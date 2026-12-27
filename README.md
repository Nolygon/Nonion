<p align="center"><img src="https://raw.githubusercontent.com/Noiraverse/Nonion/main/assets/logo/nonion_logo.png" alt="Nonion logo: a cream cat sitting inside a grey onion, cut open to show its layers" width="320"></p>

# Nonion

An open-source web engine, made for AI first and written in [Noira](https://github.com/Noiraverse/Noira).

**Status:** the very beginning. Nonion reads HTML into a tree and can't show a page yet. Names can still change.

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

All nodes are in the list `page.nodes`. Each one has `kind`, `parent`, `first`, `last`, `previous` and `next`, and the last five are places in that list. Node 0 is the page itself, and 0 in one of these fields means that there is no such node.

## Try it

Nonion needs Noira 0.3.131 or newer. The latest release of Noira is older than that, so [build Noira yourself](https://github.com/Noiraverse/Noira#install) for now.

```
noira build main.na --out nonion
nonion page.html
nonion --time page.html
```

## How well it reads HTML

The parser follows the [HTML standard](https://html.spec.whatwg.org/multipage/parsing.html), which also says what to do with pages that have mistakes in them. Two public collections test that:

| Tests | Right | Left out |
|---|---|---|
| Trees, from [web-platform-tests](https://github.com/web-platform-tests/wpt/tree/master/html/syntax/parsing) | 3,890 of 3,890 | 10 |
| Tokens, from [html5lib-tests](https://github.com/html5lib/html5lib-tests) | 7,042 of 7,042 | 4 |

Of the 10 trees, six need a script to run, and four need a `select` that copies the chosen option into its button. The 4 tokens have half of a letter in them, which UTF-8 can't hold. The same tests also read 20,000 random pages and check that every node has the right neighbours.

The source of the HTML standard is a page of 8.2 MB. Nonion reads it in 44 ms, on one core of a rented server with Linux. That is a single page on a single machine, so take it as a rough number.

To run the tests:

```
git clone --depth 1 https://github.com/html5lib/html5lib-tests
git clone --depth 1 --filter=blob:none --sparse https://github.com/web-platform-tests/wpt
git -C wpt sparse-checkout set html/syntax/parsing/resources
noira build tests.na --out tests
tests wpt/html/syntax/parsing/resources html5lib-tests/tokenizer
```

On Windows, put `-c core.autocrlf=false` behind both `git` words that clone, because some tests are about line ends.

## What is missing

- Pages in other encodings than UTF-8
- Pages that arrive bit by bit. The parser wants the whole source at once
- `template` elements that make a shadow tree (`shadowrootmode`) or change another part of the page (`for`)
- Elements more than 512 deep go next to each other instead of into each other, as in Chrome and Safari

Next come CSS, then the layout of blocks and text, and then a page in a [Noice](https://github.com/Noiraverse/Noice) window. The first goal is a simple article that looks right, without scripts or the internet.

## Sponsor

If you want to see Nonion happen, you can [sponsor its development on GitHub](https://github.com/sponsors/kynthesis).

## License

[Apache 2.0](https://github.com/Noiraverse/Nonion/blob/main/LICENSE). Some tables come from the HTML standard, and [NOTICES.txt](https://github.com/Noiraverse/Nonion/blob/main/libraries/nonion/NOTICES.txt) has its license.

A changed version needs a name of its own, and [NAMES.md](https://github.com/Noiraverse/Nonion/blob/main/NAMES.md) says how you can use ours.
