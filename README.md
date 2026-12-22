# Astro Starter Kit: Minimal

```sh
npm create astro@latest -- --template minimal
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
├── src/
│   └── pages/
│       └── index.astro
└── package.json
```

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

There's nothing special about `src/components/`, but that's where we like to put any Astro/React/Vue/Svelte/Preact components.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |
| `npm run resume`          | Render the resume to PDF and HTML                |

`npm run resume` requires [RenderCV](https://docs.rendercv.com) 2.8 on your `PATH`
(`pip install "rendercv[full]==2.8"`, Python 3.12+). It reads
`resume/Joel_Johnston_CV.yaml` and writes to `resume/rendercv_output/`.

The [Resume workflow](.github/workflows/resume.yml) also renders it on GitHub
Actions when the resume changes on `main`, or when run manually. Download the PDF
and HTML from the `resume` artifact on the workflow run page.

Runs on `main` also publish the PDF to the
[`resume` release](https://github.com/Midnight-Sky-Software-Solutions/joeljca-v5/releases/tag/resume),
which the website's Work page links to.

The phone number is deliberately left out because this repo is public. To include
it in a private copy, pass it on the command line instead of editing the YAML:

```sh
npm run resume -- --cv.phone "+1 XXX-XXX-XXXX"
```

Run `npm run resume` again afterwards to remove it from the local output.

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).
