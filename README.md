<p align="center"><img src="https://raw.githubusercontent.com/kynthesis/Nonion/main/assets/logo/nonion_logo.png" alt="Nonion logo: a cream cat sitting inside a grey onion, cut open to show its layers" width="320"></p>

# Nonion

An open-source web engine, made for AI first and written in [Noira](https://github.com/kynthesis/Noira).

**Status:** early. Nonion shows simple pages with text, tables, pictures, flexible boxes and grids in a window. You can follow links between saved pages, and fill in and send forms. It can get pages from the internet, over connections that it encrypts itself. It has an engine for JavaScript of its own, and pages can run their scripts since version 0.0.30, but its window doesn't do that yet, so most websites don't look right. Names can still change.

<p align="center"><img src="https://raw.githubusercontent.com/kynthesis/Nonion/main/assets/article.png" alt="An article about onions in a Nonion window, with a picture at the side, lists, a table and a piece of code" width="560"></p>

`view.na` shows a page like this one in a [Noice](https://github.com/kynthesis/Noice) window. The page is in `tests/pages`. Alt with the arrows left and right goes back and forward, and a page is still as you left it, with what you typed.

## What it looks like

This prints the address of every link in a page:

```
use nonion

fn main()
  let page = nonion.parse(try read_file("page.html"), false)
  for i in 0..length(page.nodes)
    if nonion.name_of(page, i) == "a" and nonion.has_attribute(page, i, "href")
      print(nonion.attribute(page, i, "href"))
```

Copy the folder `libraries/nonion` into the folder `libraries` of your program.

| Function | What it does |
|---|---|
| `parse(source, scripts)` | Reads a page. When `scripts` is `true`, what is in `noscript` counts as text, as in a browser that runs scripts |
| `parse_part(source, around, scripts)` | Reads a part of a page as if it were in the element `around`, like `innerHTML` |
| `name_of(page, node)` | The name of an element, such as `div` |
| `text_of(page, node)` | The text of a node of words or of a comment |
| `attribute(page, node, name)`, `has_attribute(...)` | The value of an attribute, and whether it is there |
| `outline(page)` | The whole tree as text, with a node on each line |
| `new_looks(width, height)` | The styles for a window of this size, before anything is read |
| `dress(page, looks)` | Reads the style sheets and works out the style of every element |
| `value_text(looks, node, property)` | What a property is for an element, such as `rgb(255, 0, 0)` |
| `make_plan(page, looks)` | Finds out which fonts, words and pictures the page needs |
| `lay_out(page, looks, plan)` | Gives everything its place |
| `places(page, looks, plan)` | Where every element is, in px |
| `paint(page, looks, plan)` | A list of boxes, words and pictures to draw, from the back to the front |
| `move_mouse(page, looks, plan, x, y)`, `leave_mouse(...)` | Tells the page where the mouse is |
| `current_value(page, looks, node, property)`, `current_extent(page, looks, plan, node)` | A style, and where an element is, right after a script changed the page. Set `page.scripted` before the first `make_plan` |
| `press_mouse(...)`, `release_mouse(...)`, `turn_wheel(...)` | The button goes down and comes up, and the wheel |
| `type_text(page, looks, what)`, `press_key(...)` | Typed or pasted letters, and all other keys |
| `pointer_at(page, looks, plan, x, y)`, `element_at(...)` | How the mouse should look at a place, and which element is there |
| `field_value(page, node)`, `is_checked(page, node)` | What is in a field, and whether it is ticked |
| `aim(page, name)` | Finds the element that the end of an address names |
| `title(page)`, `icon(page)`, `base(page)` | The title, the address of the icon, and the address that links count from |
| `font_choices(looks, plan, which)` | The fonts to try for one of `plan.faces`, those that the page brings included |
| `font_from(data, weight, slanted)` | A plain font file from one that a website sent, for one weight |
| `resolve(base, what)` | The whole address for a link |
| `data_of(address)` | The bytes in an address that begins with `data:` |

All nodes are in the list `page.nodes`. Each one has `kind`, `parent`, `first`, `last`, `previous` and `next`, and the last five are places in that list. Node 0 is the page itself, and 0 in one of these fields means that there is no such node.

`libraries/nonion` never opens a file or the internet itself. The part that does is described under [Opening websites](#opening-websites). When a page wants a style sheet from somewhere else, its address is in `looks.missing` after `dress`. Get the sheet, put it into `looks.files` of new looks under that address, and call `dress` again. `main.na` shows how.

After the mouse or a key did something, `page.stale` says what to do again: 0 for nothing, 1 for `paint`, 2 for everything from `make_plan` on, and 3 for everything from `dress` on. Set it back to 0 afterwards. `page.wishes` has what the page wants of the program: to open an address, to send a form, to scroll somewhere, or to show a warning at a field. `page.copied` is what goes onto the clipboard.

It doesn't draw or read fonts either. After `make_plan`, the program says how large the letters of each font in `plan.faces` are and how wide they are on average, how wide each word in `plan.words` is and how large each picture in `plan.pictures` is. Then come `lay_out` and `paint`. A picture that can't be loaded gets the width -2, so that its text shows instead. SVG drawings in the page come as pictures whose address begins with `data:`. Text in them is a `<letters>` there, and `letters_drawn` of `libraries/canvas` turns those into lines with the fonts of the program. When a picture has `shape`, all of its dots have to be white, because `Draw.tinted` draws it in a color of the page. `view.na` does all of it, except for the fonts that a page brings along. [Nofu](https://github.com/kynthesis/Nofu) loads those too. `font_choices` says which files a page needs, and `font_from` unpacks them (WOFF2 with Brotli, and WOFF) and takes one weight out of a file that has them all.

## Opening websites

`libraries/fetch` gets what is behind an address. Everything from the system's sockets up is written in Noira and in that folder: looking up names, TLS 1.3 and 1.2, checking certificates, HTTP/1.1, unpacking and cookies. No other library is involved.

> **Nobody outside of this project has reviewed the encryption yet.** It passes the tests below and refuses what it can't verify, but tests don't find every mistake. Don't use it for passwords, money or anything else that must stay secret until someone who knows this field has looked through it.

```
use fetch

fn main()
  let web = fetch.new_web("", "en")
  let id = fetch.begin(web, fetch.Request(address="https://pypi.org/"))
  while not fetch.is_done(web, id)
    fetch.work(web, 10)
    fetch.rest(web, 100)
  let page = fetch.look(web, id)
  if page
    if page.problem != ""
      print(page.problem)
    else
      print(fetch.page_text(page))
  fetch.close(web)
```

It needs the folder `libraries/nonion` next to it, for the addresses. `get.na` is a small program that uses it.

| Function | What it does |
|---|---|
| `new_web(folder, language)` | Begins. Cookies are kept in `folder`. With `""` they are forgotten at the end, which is right for private windows |
| `begin(web, request)` | Starts to get something and gives its number. Many can be on their way at once |
| `work(web, time)` | Does what can be done now, for about `time` milliseconds, and never waits. A window calls it in each frame |
| `is_done(web, id)`, `look(web, id)` | Whether it's there, and everything that is known about it |
| `stop(web, id)` | Ends it, or forgets it after use |
| `rest(web, time)` | Waits until something happens. For programs without a window |
| `page_text(page)` | The page as UTF-8. It knows UTF-8, UTF-16 and Windows-1252 |
| `clear_cookies(web)`, `close(web)` | Forgets all cookies and which websites only want encryption, and ends everything |
| `save_sealed_file(path, what)`, `read_sealed_file(path)` | For files that nobody else may read. On Windows only the same account on the same computer can open them, and cookies are kept that way too |
| `keep_withdrawn(web, folder)` | Gets the lists of withdrawn certificates that Firefox uses, looks for newer ones every six hours, and keeps them in this folder. `count_withdrawn(web)` says how many are here |
| `trust(web, certificates)` | Trusts more authorities, such as the one of a company |

What `look` gives has the `address` where it came from in the end, the `status`, the `type`, the `body`, how many bytes came (`got`) and are `expected`, and whether the website wants it saved as a file (`saves`, `name`). When nothing came, `problem` says why in plain words, and `distrusts` is true when it was about the certificate.

What it takes:

- TLS 1.3 and 1.2 with AES-GCM or ChaCha20-Poly1305, and keys from X25519, P-256 or P-384. Nothing older or weaker
- Certificates with RSA keys of at least 2048 bits, P-256 or P-384, from authorities that the computer trusts. On Windows the list of Mozilla is added, because Windows only gets most of its own when it needs them
- With `keep_withdrawn`, no certificate that Mozilla's lists ([CRLite](https://github.com/mozilla/crlite)) know as withdrawn. This computer looks it up by itself, so nobody learns which website is opened. A certificate that is newer than the lists, or from an authority that they don't cover, counts as fine

What it doesn't do yet:

- Without `keep_withdrawn` it only knows Mozilla's short list of certificates that were taken back before their time. Dates that Mozilla and Windows set for an authority do count, and so do the certificates that Windows refuses
- No keys that are safe from quantum computers
- No HTTP/2 or HTTP/3, and no proxies
- Names under which everybody can have a website, such as `co.uk` and `github.io`, come from the [Public Suffix List](https://publicsuffix.org) of December 2026. A newer list needs a newer Nonion

| Tests | Right | Where we differ on purpose |
|---|---|---|
| Encryption, from [Wycheproof](https://github.com/C2SP/wycheproof) | 8,239 of 8,239 | 0 |
| Certificates, from [x509-limbo](https://github.com/C2SP/x509-limbo) | 9,734 of 9,799 | 65 |
| Servers made with OpenSSL, good ones and bad ones | 38 of 38 | 0 |

`tests_fetch.na` lists the 65 with the reasons. We also ran the tests for TLS programs from [BoringSSL](https://github.com/google/boringssl/tree/main/ssl/test) and fixed what they found. What is left there are things that we don't have, other numbers for the same refusal, and one old workaround for Java servers. And we put a program between the server and Nonion that changed, dropped, repeated or cut off bytes in about 9,500 connections. All but ten were refused. In the ones that we looked at, the change was in a version number that the standard says to ignore, or in the goodbye behind a whole page.

## Running JavaScript

`libraries/canvas` draws what a page puts into a `<canvas>`, into plain dots and without a graphics card. It has paths, lines with corners and dashes, gradients, patterns, pictures, shadows, all 26 ways to mix colors, clipping, text from TrueType fonts and `.png` files. `tests_canvas.na` draws a picture with most of that, and `tests/canvas/sample.html` draws the same in other browsers. Letters stand without the font's rules for pairs, and 3D isn't there.

`libraries/media` takes MP4 films in pieces apart, the way websites with video send them, and keeps the packed pictures and sounds in order, also when the quality changes in the middle. It doesn't unpack them, because that needs the system. It also reads whole MP4 and MP3 files in any order. `tests_media.na` tests it, with small files that ffmpeg made.

`libraries/script` runs JavaScript. It is written in Noira too, and doesn't use another engine:

```
use script

fn main()
  let engine = script.new_engine()
  script.add_print(engine)
  script.run_script(engine, "print([1, 2, 3].map(x => x * 2))", "first.js")
  if script.has_failed(engine)
    print(script.shown_mistake(engine))
  script.run_jobs(engine)
```

`js.na` runs the files that you give it in the same way. A script can only reach what the program hands to it, and an engine cleans up its memory by itself. `engine.most_time` stops a script after so many milliseconds.

The engine turns a script into steps and goes through them one by one. It has no compiler to machine code.

One file, `libraries/script/waiting.js`, is JavaScript and not Noira. It has a few built-in functions that wait for promises, such as `Array.fromAsync`. The engine runs that file itself, because `await` says it best.

### Scripts in a page

A page with scripts is read in steps, because a script stops the reading until it ran. The program goes on with it for as long as there is something to do:

```
let page = nonion.begin_reading(source)
page.address = "https://example.com/"
let engine = script.new_engine()
script.begin_page(engine, page, nonion.new_looks(800.0, 600.0))
while script.run_page(engine, 30.0)
  show_what_is_there(engine.pages[0])
```

Afterwards, `engine.pages[0]` has the page in `documents[0]`, what its scripts wrote to the console in `said`, and what they want from the program in `wants`: a file from the internet, another address, a cookie, a message on the screen. The program decides what a page gets, and answers with functions such as `got_load`. It also hands over the mouse and the keys, with functions such as `press_mouse` and `press_key`, so that the page hears of them first. The comments in `script.na` name them all, and `tests_pages.na` is a small program that does it.

jQuery, React, Vue and D3 work on our test pages. Of the browsers' own tests in [web-platform-tests](https://github.com/web-platform-tests/wpt) for the tree and for addresses, 55,310 of 65,290 are right so far. Many of the rest need windows of other websites. `tests_pages.na` can also run a website that was saved to a folder.

Streams work too, with 1,214 of 1,312 public tests right. That includes streams of bytes, whose readers can bring their own memory.

`IntersectionObserver` counts `rootMargin` in `px` and `%`, scrolling boxes between an element and its root, and thresholds as Chrome does. It doesn't have `scrollMargin` or `trackVisibility` yet.

Elements can move with `moveBefore`, which keeps focus and doesn't load frames again. Forms send the `formdata` event, and what a script changes there is what gets sent.

`Worker` and `BroadcastChannel` work, with 1,006 of 1,301 public tests right. A worker doesn't run on a thread of its own. It takes turns with its page, one step after the other, so it can't use more than one core, but the page and the program need nothing new for it. `SharedWorker` is missing.

`SharedWorker` works between the frames of one page. Two tabs don't share one yet, because each tab is a process of its own. Messages arrive in the order in which they were sent, also between frames, workers and ports.

`crypto.subtle` works on pages with encryption: SHA, HMAC, AES, RSA, the curves P-256, P-384 and P-521, Ed25519, X25519, HKDF and PBKDF2, with 17,206 of 19,055 public tests right. Nearly all of the others are for the curves Ed448 and X448, which aren't there. Everything is done at once, so a page stands still while it makes an RSA key, about a tenth of a second for 2048 bits. The encryption is in `libraries/fetch` and written in Noira. Nobody outside of this project has reviewed it yet.

`indexedDB` works, with 2,694 of 2,765 public tests right. A page keeps its databases in its own memory and works with them there. The program only puts what a transaction changed at the end of a file, and takes turns between pages in several processes that write to the same database. `Keeper` in `libraries/fetch` does that side, and Windows seals the files for the account of the person. All of an open database is in memory, so one can have up to 800 MB. Most of what is missing is storage buckets and shared workers.

`cookieStore` works in windows over a safe connection, on top of `document.cookie`. Its `change` event only comes for changes that the page makes itself. `document.startViewTransition` runs the update but doesn't animate it yet, so `ready` always rejects. `document.caretPositionFromPoint` and `caretRangeFromPoint` give the letter that a click would put the cursor at. The Navigation API isn't there yet.

Service workers are there but turned off, because they only do half of their work. With `Engine.serves`, pages can register them, talk to them and let them answer `fetch`, `XMLHttpRequest` and modules, and they are kept for the next start. Pages themselves, pictures, style sheets and frames are loaded by the program and don't go through them yet, and each tab runs a worker of its own.

`Notification`, `navigator.permissions`, `navigator.storage`, `navigator.mediaDevices`, `navigator.geolocation`, `navigator.mediaSession` and `navigator.mediaCapabilities` are there because websites use them without asking first. Nonion can't show notifications, use a camera or know the place of a person yet, so it says "denied" or "not allowed" there. `navigator.storage.estimate` doesn't know yet how much a website keeps and says 0.

`caches` works in pages and workers over a safe connection, with 140 of 149 public tests right. The other nine need a test server that runs Python. Each website has one file with the list of its caches, and answers above 4 KB have files of their own, so a step only reads and writes what it needs. With 15 MB in 150 answers, a search that finds nothing takes 0.1 ms, reading an answer 0.6 ms and storing a small one 0.25 ms. A tab can delete a cache that another tab still has open, and that tab then loses its large answers.

`CompressionStream` and `DecompressionStream` pack and unpack `gzip`, `deflate`, `deflate-raw` and `brotli` in pages and workers. 302 of 320 public tests are right. Of the others, 16 need shared memory, one needs a helper file that wasn't there, and one is about Brotli's large window, which isn't in the standard.

`navigator.locks` works between the page, its frames and its workers, but not yet between tabs, because each tab runs in a process of its own. `scheduler` has `postTask` and `yield`, with priorities that can change. 235 of 275 public tests for these two and for stopping things with `AbortSignal` are right. Of the other 40, 23 are about pages that are kept after leaving them, which this engine doesn't do.

`WebAssembly` works, with 38,614 of 39,268 public tests for its core right. That leaves out the tests for vectors, exceptions and garbage collection, which aren't there yet, and neither is shared memory. Nonion checks a module when it is read and turns each function into steps of its own when it is first called, so nothing becomes machine code. References, bulk memory and tail calls work.

What a person marks with the mouse is what `getSelection` gives, and what a script selects is shown as marked and gets copied. `selectstart` and `selectionchange` tell of both, also in fields. Ranges know where their words are, line by line. Marking with the keys only works in fields and editors.

People can write in any part of a page with `contenteditable`, as in mail and chat. The keys move, mark, delete, split and join lines there, Ctrl with B, I and U changes the letters, and Ctrl+Z takes a change back. Scripts hear `beforeinput` with the places that would change, `textInput` and `input`, and `execCommand` knows lists, blocks, links, colors and fonts. Quill, ProseMirror, Lexical, Slate and Draft.js gave the same text as in Chrome after the same 20 steps of typing. Missing are writing with an input method, such as for Chinese, and checking the spelling.

`URLPattern` passes all 370 public tests for its patterns.

Pages can put texts on the clipboard for a few seconds after a click or a key, with `navigator.clipboard`, `ClipboardItem` or `execCommand`. They never read it by themselves, and only get what somebody pastes. `copy`, `cut` and `paste` come with a `DataTransfer`, and so does dragging, for elements with `draggable` and for files that the program hands over with `script.drag_files` and `script.drop_files`. Nothing is drawn next to the mouse yet while something is dragged.

Pages can ask for the whole screen, with the names that begin with `webkit` too, and forms can take files. Both only work within five seconds after a click or a key, and each click is good for one question. The page says what it wants in `Wants.full` and `Wants.files`, and the program answers with `script.went_full` and `script.give_files`. When the person leaves the whole screen, it calls `script.leave_full`. A page never sees where a chosen file is, only its name and what is in it. Of the 183 public tests for both, 148 are right. Keys that a page locks and permissions are missing.

`Content-Security-Policy` works for scripts with nonces, hashes and `strict-dynamic`, for `eval`, handlers and `javascript:` addresses, for `style` elements and attributes, and for everything that a page loads. A frame with a `data:` address or `srcdoc` has the policies of the page that made it, which a program with several processes passes on in `Want.policies`. The program puts the headers of the page into `Document.policies`, and asks `may_load` before it gets a picture, a font, a film or a frame by itself. Pages hear about what was refused through `securitypolicyviolation`. Reports to a server and `trusted-types` are missing. `integrity` is checked for scripts, modules, style sheets and `fetch`, with 62 of 65 public tests right.

`trustedTypes` works, with the checks that `require-trusted-types-for` and `trusted-types` ask for: 2,605 of 2,993 public tests are right. `CloseWatcher`, dialogs and popovers share one order for the Escape key, with 76 of 83 right.

`EventSource` works, with 134 of 140 public tests right. The other six measure pauses with a clock that our test program lets run ahead. A `fetch` whose answer takes a while hands its script what is there so far, so chats that write word by word do that here too. The program says how a load goes on with `load_began`, `load_brings` and `load_ended`.

`WebSocket` works, with 655 of 730 public tests right. Most of the others need a server that our test program doesn't play. The line itself is in `libraries/fetch` (`begin_line`), and the program carries what both sides say between it and the page.

`importScripts`, an `XMLHttpRequest` that isn't `async`, `confirm` and `prompt` make a script wait in the middle of a function. The program gives `asks_now` the address of a function for that, which the engine calls and which comes back with the answer. `question_at` in `script.na` says how.

`<video>` and `<audio>` play what scripts hand over in pieces through Media Source Extensions, which is how YouTube and most large video sites send their films. Nonion reads MP4 with H.264 and AAC, and WebM with VP9, VP8 and Opus when the program names those in `film_kinds`. It keeps the pieces, sends the events and does the waiting and jumping. Unpacking and showing them is the program's part: it sets `plays_films`, carries out what `film_orders` asks for and reports back with `film_told`. Of the public tests for Media Source, 256 of 337 are right. Films and sounds that a page names by their address play too, as MP4, WebM or MP3. Nonion loads them in stretches of about a megabyte, so a jump only needs what stands there. With `controls`, Nonion draws the buttons itself and plays, jumps and changes the volume when a person clicks them or uses the keys. One of the buttons gives the film the whole screen, and so do two clicks on the film.

### How well it does

[test262](https://github.com/tc39/test262) is the public collection of tests for JavaScript. We leave out proposals that browsers don't have yet, and tests that need threads. Of the 83,015 runs that are left, 270 go wrong. `tests/js/known.txt` lists them.

We also ran 18 well-known libraries, among them React, TypeScript, Babel, D3, lodash and KaTeX. They gave the same results as in Node 22.

This is how fast the engine is in Octane, an old collection of speed tests from Google. More points are better:

| | Nonion | Node 22 without its compilers (`--jitless`) | Node 22 |
|---|---|---|---|
| Richards | 643 | 761 | 1,633 |
| DeltaBlue | 786 | 1,208 | 2,953 |
| Splay | 2,178 | 4,189 | 6,490 |
| EarleyBoyer | 2,205 | 2,617 | 4,160 |
| NavierStokes | 1,132 | 2,134 | 43,691 |
| PdfJS | 3,159 | 7,297 | 14,396 |
| TypeScript | 9,452 | 19,022 | 65,220 |
| RegExp | 420 | 2,852 | 8,158 |

Scripts can ask for the sizes, places and paths of SVG drawings, and a click finds the shape under it. Text in drawings is measured without its fonts when a page runs outside of a window.

Popovers and dialogs work with their buttons, events, the Escape key and clicks outside. Of the browsers' own 3,942 checks for them, 3,530 pass. Most of the others need pages inside of pages or full screen.

Web components work: `attachShadow`, slots, `slotchange`, templates with `shadowrootmode`, own elements with all their callbacks, also those that extend a built-in one, and own elements as fields of a form. A test page with most of that says the same as in Chromium.

Pages can have other pages inside of them. An empty `iframe` has its window and document right away, and `srcdoc` and pages of the same website load into it. All of them share one engine, and each has its own built-in objects in `engine.pages`, where `has_page` and `enter_page` find them. The program sets `engine.takes_frames = true`, loads what `Wants.frame` asks for and answers with `begin_frame_page`. Nodes can move from one page to another, and links and forms find a frame by its name.

Frames of other websites need an engine of their own, best in a process of its own. The program says so with `frame_elsewhere`, begins their page with `begin_page_in_frame`, and carries messages: each `Wants.message` goes to `got_message` of the other engine. Such pages see nothing of each other but what browsers allow, and `sandbox` holds for a frame and for all inside of it. Still missing are the history of a frame and windows that `window.open` makes.

`transition`, `animation` with `@keyframes` and `Element.animate` move things, with their events and everything that scripts can ask about them. `wants_frame` says that a picture has to follow, and `begin_frame` moves everything to the time of that picture. Of the 8,410 public tests for it, 6,135 are right. Most of the others ask for properties that Nonion doesn't know, or for animations that follow the scroll bar.

Scripts draw on a canvas with `getContext("2d")`, `OffscreenCanvas`, `Path2D`, `ImageData`, `createImageBitmap`, `toDataURL` and `toBlob`. What a picture from another website was drawn on can't be read any more. Of the 1,524 public tests for a canvas in the page, 1,051 are right. Most of the others ask for layers, colors with 16 bits and `CanvasFilter`, which few websites use. `toDataURL` always gives a .png file, `filter` and the space between words don't change the drawing yet, and there is no WebGL. Fonts from `FontFace` load like those of a style sheet, but `load()` says yes before the font is there.

`Intl` writes numbers, dates and lists in 398 languages and regions, with the data of Unicode's CLDR 49.1. `locales.bin` and `zones.bin` hold that data and the time zones of the world. Two Python scripts packed them. The engine counts in UTC and writes in English until the program sets `engine.zone_name = script.system_time_zone()` and `engine.language = "vi"`.

What is missing: `Temporal`, `Intl.DurationFormat`, tail calls, and threads for `Atomics.wait`. The last digit of `Math.pow` can differ from Chrome's.

## Try it

Nonion needs Noira 0.3.131 or newer. The latest release of Noira is older than that, so [build Noira yourself](https://github.com/kynthesis/Noira#install) for now.

```
noira build main.na --out nonion
nonion page.html
nonion --styles page.html
nonion --time --styles page.html
nonion --do steps.txt page.html
```

`--do` uses a page as a person would, with steps such as `click 40 12`, `type Hello` and `key Tab`, and prints what is in its fields. `main.na` lists all steps.

The window needs Noice 0.1.149 or newer, and Noice needs Noira 0.3.160. Put the folder `libraries/noice` from [its repository](https://github.com/kynthesis/Noice) next to `libraries/nonion`:

```
noira build view.na --out view
view tests/pages/article.html
```

## How well it reads HTML

The parser follows the [HTML standard](https://html.spec.whatwg.org/multipage/parsing.html), which also says what to do with pages that have mistakes in them. Two public collections test that:

| Tests | Right | Left out |
|---|---|---|
| Trees, from [web-platform-tests](https://github.com/web-platform-tests/wpt/tree/master/html/syntax/parsing) | 3,890 of 3,890 | 10 |
| Tokens, from [html5lib-tests](https://github.com/html5lib/html5lib-tests) | 7,042 of 7,042 | 4 |

Of the 10 trees, six need a script to run, and four need a `select` that copies the chosen option into its button. The 4 tokens have half of a letter in them, which UTF-8 can't hold. The same tests also read 20,000 random pages and check that every node has the right neighbours.

## How well it reads CSS

| Tests, from [css-parsing-tests](https://github.com/servo/rust-cssparser/tree/main/src/css-parsing-tests) | Right | Left out |
|---|---|---|
| Tokens | 44 of 44 | 0 |
| Colors | 24,359 of 24,359 | 3 |

The colors that are left out are `currentcolor`, which depends on the element.

There is no public collection for whole pages that works without scripts, so we compared Nonion with Chrome 159. We took 54 pages with random style sheets and five long ones with Bootstrap, Bulma and the style sheet of GitHub's documents. Of 6 million values, 214 were different. Eight more pages with random `:has()` rules had 522,135 values, all the same. Most of the 214 are about the smallest size of letters, `svg` pictures, pictures that couldn't load and form elements. In a few places, Firefox agrees with Nonion.

## How well it lays out pages

We made random pages and asked Chrome 159 where every element is. An element counts as right when its place and its size are the same to about a tenth of a px. All letters come from the test font Ahem, where each one is as wide as it is high.

| 50 random pages with | Elements | Right |
|---|---|---|
| Blocks, lists and lines of text | 1,637 | 92% |
| Floats too | 956 | 89% |
| Only tables | 1,932 | 98% |
| Everything, also boxes with a place of their own | 2,908 | 75% |
| Flexible boxes in each other | 1,463 | 97% |
| Form fields, on 400 pages | 9,870 | 98% |
| Grids in each other, on 400 pages | 10,701 | 98% |

One wrong line moves everything below it, so a single mistake often makes half of a page count as wrong. The pages also mix things that nobody would write. In the picture of the article above, 1.5% of the dots are clearly different from Chrome, but the two look the same at a glance.

## How well it takes clicks and keys

We made 240 random pages with forms, links and lists, and did the same random clicks and keys in Nonion and Chrome 159, about 14 on each page. After each step we compared which element has the keys, what is selected in it, what is in every field, and where a link or form wants to go. A page ends at its first difference. Of 3,429 steps, 28 were different. Most of these are about drags, double clicks, Ctrl+Z, and where Tab goes on from after a click beside a field.

We also asked both which element is under the mouse, at 233,684 places. In 99.5% of them it was the same one.

## Compared with the big engines

We ran the same tree tests in the browsers, 1,959 of them without scripts, on a rented server with Linux and four cores. The page is the source of the HTML standard, which has 8.2 MB.

| | Trees that are wrong | Reading the page |
|---|---|---|
| Nonion | 4 | 44 ms |
| Firefox 153 (Gecko) | 101 | 143 ms |
| Chrome 159 (Blink) | 17 | 194 ms |
| WebKitGTK 2.52 | 115 | 243 ms |

Most of the wrong ones are about new rules, such as what `<?` means since 2026. The times are the best of 12 or more. They don't compare exactly the same work: the browsers make a tree that scripts can use, and Nonion's can't be used by scripts yet. The browsers get the page as text that is ready, while Nonion still checks its bytes.

This is how long it takes to read the style sheet and work out all styles:

| | Bootstrap, 18,132 elements | Bulma, 2,966 elements | GitHub, 4,552 elements |
|---|---|---|---|
| Nonion | 20 ms | 12 ms | 3 ms |
| Chrome 159 | 40 ms | 15 ms | 10 ms |
| Firefox 153 | 56 ms | 30 ms | 13 ms |
| WebKitGTK 2.52 | 144 ms | 29 ms | 20 ms |

The browsers know many more properties than Nonion, which costs them time too.

And this is how long styles and layout take together when the page and its fonts are loaded already, as after a change of the window's size:

| | Bootstrap, 5,601 elements | Bulma, 5,777 elements | Grids, 4,135 elements | GitHub, 4,552 elements |
|---|---|---|---|---|
| Nonion | 28 ms | 27 ms | 17 ms | 20 ms |
| Chrome 159 | 35 ms | 28 ms | 32 ms | 50 ms |
| Firefox 153 | 42 ms | 32 ms | 37 ms | 47 ms |
| WebKitGTK 2.52 | 86 ms | 73 ms | 83 ms | 98 ms |

These are other pages than above. The first two are made of menus, cards and columns, and about a third and half of their elements are flexible boxes. We wrote the third one with cards, photos, forms and lists of prices in grids. On all three, every element is where Chrome puts it, with the same test font as above.

This still isn't the same work. The browsers know more properties, such as shadows. Nonion's time includes the list of what to draw, and theirs doesn't.

To run the tests:

```
git clone --depth 1 https://github.com/html5lib/html5lib-tests
git clone --depth 1 --filter=blob:none --sparse https://github.com/web-platform-tests/wpt
git clone --depth 1 https://github.com/servo/rust-cssparser
git -C wpt sparse-checkout set html/syntax/parsing/resources
noira test libraries/nonion/checks.na
noira build tests.na --out tests
tests wpt/html/syntax/parsing/resources html5lib-tests/tokenizer rust-cssparser/src/css-parsing-tests
```

The tests for `libraries/fetch` need the program `openssl` for its servers:

```
git clone --depth 1 https://github.com/C2SP/wycheproof
git clone --depth 1 https://github.com/C2SP/x509-limbo
noira test libraries/fetch/checks.na
noira build tests_fetch.na --out tests_fetch
tests_fetch vectors wycheproof chains x509-limbo/limbo.json servers internet
```

And these are for `libraries/script`. `.github/workflows/ci.yml` shows how to make `list.txt`, the list of files to run:

```
git clone --depth 1 https://github.com/tc39/test262
noira build tests_js.na --out tests_js
tests_js tests/js
tests_js test262 test262 list.txt tests/js/known.txt
```

On Windows, put `-c core.autocrlf=false` behind the `git` words that clone, because some tests are about line ends.

## What is missing

- Pages in other encodings than UTF-8
- Pages that arrive bit by bit. The parser wants the whole source at once
- In shadow trees, `:host-context()` and slots that a script fills by hand (`assign`). `template` elements that change another part of the page (`for`) do nothing
- Elements more than 512 deep go next to each other instead of into each other, as in Chrome and Safari
- `@scope`, and questions of `@container` about styles (`style()`). Questions about sizes work, and so do lengths such as `cqw`
- `subgrid`, and boxes with a place of their own that are placed by the lines of a grid
- Words stay level in a box that is turned with `transform`, and nothing leans or has a depth
- Slow changes of color work as lines, circles and turns around a point (`linear-gradient`, `radial-gradient`, `conic-gradient` and their repeating forms), but only mixed in sRGB and without hints between two colors
- Masks only cut a shape out of a background, which is what websites use for icons. `clip-path` knows `inset` without round corners. It cuts circles only out of the background of a box, and words and pictures behind a shape with corners (`polygon`) are cut at the box around the shape. `filter: blur()` works for pictures and for boxes with nothing in them, but not for text
- Corners that are wider than high
- `font-stretch`, `size-adjust` and `ascent-override`. Fonts in WOFF2, WOFF, .ttf and .otf files work
- Fields for dates, times, colors and files show what the page puts in, but you can't change them yet. Their words are always in English
- Formulas (MathML) don't look at the font for how high each letter is, so their parts can stand a little off. Long arrows and braces over a formula stay short, and `font-variant: small-caps` shows usual letters
- In SVG drawings, `baseline-shift`, cuts and masks in units of the shape itself (`objectBoundingBox`), and text from fonts with cubic curves (.otf)
- Selecting text on the page. It only works in fields
- Forms that send with POST have nowhere to go in `view.na`. The program gets what to send
- `dir="auto"` and `:dir()`, `::first-letter`, `::first-line`, shadows of letters, and lines between columns or headings across all of them

The first goal was a simple article that looks right, without scripts or the internet. Flexible boxes, form fields and grids are in too now, because nearly every website uses them.

## Sponsor

If you want to see Nonion happen, you can [sponsor its development on GitHub](https://github.com/sponsors/kynthesis).

## License

[Apache 2.0](https://github.com/kynthesis/Nonion/blob/main/LICENSE). Some tables come from the HTML standard, and [NOTICES.txt](https://github.com/kynthesis/Nonion/blob/main/libraries/nonion/NOTICES.txt) has its license, and the one for the list of words that is part of Brotli. The list of authorities in `libraries/fetch/roots.pem` comes from Mozilla and has [a license of its own](https://github.com/kynthesis/Nonion/blob/main/libraries/fetch/NOTICES.txt). [Another file](https://github.com/kynthesis/Nonion/blob/main/libraries/script/NOTICES.txt) has the notices for the parts of `libraries/script` that come from others.

A changed version needs a name of its own, and [NAMES.md](https://github.com/kynthesis/Nonion/blob/main/NAMES.md) says how you can use ours.
