<p align="center"><img src="https://raw.githubusercontent.com/Noiraverse/Nonion/main/assets/logo/nonion_logo.png" alt="Nonion logo: a cream cat sitting inside a grey onion, cut open to show its layers" width="320"></p>

# Nonion

An open-source web engine, made for AI first and written in [Noira](https://github.com/Noiraverse/Noira).

**Status:** early. Nonion shows simple pages with text, tables, pictures, flexible boxes and grids in a window. It shows form fields too, but you can't type into them yet. It has no scripts and no internet, so most websites don't look right. Names can still change.

<p align="center"><img src="https://raw.githubusercontent.com/Noiraverse/Nonion/main/assets/article.png" alt="An article about onions in a Nonion window, with a picture at the side, lists, a table and a piece of code" width="560"></p>

`view.na` shows a page like this one in a [Noice](https://github.com/Noiraverse/Noice) window. The page is in `tests/pages`.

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

All nodes are in the list `page.nodes`. Each one has `kind`, `parent`, `first`, `last`, `previous` and `next`, and the last five are places in that list. Node 0 is the page itself, and 0 in one of these fields means that there is no such node.

Nonion never opens a file or the internet itself. When a page wants a style sheet from somewhere else, its address is in `looks.missing` after `dress`. Get the sheet, put it into `looks.files` of new looks under that address, and call `dress` again. `main.na` shows how.

It doesn't draw or read fonts either. After `make_plan`, the program says how large the letters of each font in `plan.faces` are and how wide they are on average, how wide each word in `plan.words` is and how large each picture in `plan.pictures` is. Then come `lay_out` and `paint`. `view.na` does all of it in about 300 lines, most of them to find the fonts of the system.

## Try it

Nonion needs Noira 0.3.131 or newer. The latest release of Noira is older than that, so [build Noira yourself](https://github.com/Noiraverse/Noira#install) for now.

```
noira build main.na --out nonion
nonion page.html
nonion --styles page.html
nonion --time --styles page.html
```

The window needs Noice, and Noice needs Noira 0.3.157. Put the folder `libraries/noice` from [its repository](https://github.com/Noiraverse/Noice) next to `libraries/nonion`:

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

## Compared with the big engines

We ran the same tree tests in the browsers, 1,959 of them without scripts, on a rented server with Linux and four cores. The page is the source of the HTML standard, which has 8.2 MB.

| | Trees that are wrong | Reading the page |
|---|---|---|
| Nonion | 4 | 44 ms |
| Firefox 153 (Gecko) | 101 | 143 ms |
| Chrome 159 (Blink) | 17 | 194 ms |
| WebKitGTK 2.52 | 115 | 243 ms |

Most of the wrong ones are about new rules, such as what `<?` means since 2026. The times are the best of 12 or more. They don't compare exactly the same work: the browsers make a tree that scripts can use, and Nonion has none of that. The browsers get the page as text that is ready, while Nonion still checks its bytes.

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
| Nonion | 19 ms | 22 ms | 12 ms | 14 ms |
| Chrome 159 | 30 ms | 26 ms | 28 ms | 39 ms |
| Firefox 153 | 41 ms | 34 ms | 29 ms | 39 ms |
| WebKitGTK 2.52 | 75 ms | 58 ms | 73 ms | 87 ms |

These are other pages than above. The first two are made of menus, cards and columns, and about a third and half of their elements are flexible boxes. We wrote the third one with cards, photos, forms and lists of prices in grids. On all three, every element is where Chrome puts it, with the same test font as above.

This still isn't the same work. The browsers know more properties, such as shadows. Nonion's time includes the list of what to draw, and theirs doesn't.

To run the tests:

```
git clone --depth 1 https://github.com/html5lib/html5lib-tests
git clone --depth 1 --filter=blob:none --sparse https://github.com/web-platform-tests/wpt
git clone --depth 1 https://github.com/servo/rust-cssparser
git -C wpt sparse-checkout set html/syntax/parsing/resources
noira build tests.na --out tests
tests wpt/html/syntax/parsing/resources html5lib-tests/tokenizer rust-cssparser/src/css-parsing-tests
```

On Windows, put `-c core.autocrlf=false` behind the `git` words that clone, because some tests are about line ends.

## What is missing

- Pages in other encodings than UTF-8
- Pages that arrive bit by bit. The parser wants the whole source at once
- `template` elements that make a shadow tree (`shadowrootmode`) or change another part of the page (`for`)
- Elements more than 512 deep go next to each other instead of into each other, as in Chrome and Safari
- `color-mix()`, `@container`, `@scope` and `@property`
- `subgrid`, and boxes with a place of their own that are placed by the lines of a grid
- Properties for shadows, movement and pictures in the background. They are left out, as in a browser that doesn't know them
- Form fields only show what the page puts in. You can't type, tick or choose anything yet, and calendars and clocks show their words in English
- Text that goes from right to left, `::first-letter`, `::first-line`, shadows and columns
- Links that do something when you click them
- `ex` and `ch` are always half of the size of the letters

The first goal was a simple article that looks right, without scripts or the internet. Flexible boxes, form fields and grids are in too now, because nearly every website uses them.

## Sponsor

If you want to see Nonion happen, you can [sponsor its development on GitHub](https://github.com/sponsors/kynthesis).

## License

[Apache 2.0](https://github.com/Noiraverse/Nonion/blob/main/LICENSE). Some tables come from the HTML standard, and [NOTICES.txt](https://github.com/Noiraverse/Nonion/blob/main/libraries/nonion/NOTICES.txt) has its license.

A changed version needs a name of its own, and [NAMES.md](https://github.com/Noiraverse/Nonion/blob/main/NAMES.md) says how you can use ours.
