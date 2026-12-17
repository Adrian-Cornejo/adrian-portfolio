# Astro Starter Kit: Basics

```sh
npm create astro@latest -- --template basics
```

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/withastro/astro/tree/latest/examples/basics)
[![Open with CodeSandbox](https://assets.codesandbox.io/github/button-edit-lime.svg)](https://codesandbox.io/p/sandbox/github/withastro/astro/tree/latest/examples/basics)
[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/withastro/astro?devcontainer_path=.devcontainer/basics/devcontainer.json)

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

![just-the-basics](https://github.com/withastro/astro/assets/2244813/a0a5533c-a856-4198-8470-2d67b1d7c554)

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
│   └── favicon.svg
├── src/
│   ├── layouts/
│   │   └── Layout.astro
│   └── pages/
│       └── index.astro
└── package.json
```

To learn more about the folder structure of an Astro project, refer to [our guide on project structure](https://docs.astro.build/en/basics/project-structure/).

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

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).

# adrian-portfolio

## Sección de Navidad 🎄

Árbol de Navidad 3D interactivo (Three.js + React Three Fiber), generado por código: no usa modelos externos.

- Página completa: `/navidad`, pensada para enlazarla desde Instagram.
- Del 1 de diciembre al 6 de enero, la primera vista (Hero) se viste de temporada automáticamente: nieve, marco de guirnalda con luces en la foto y un botón con los días que faltan para Navidad que abre `/navidad` en una pestaña nueva. Fuera de esas fechas el Hero vuelve a la normalidad sin tocar código. Para verlo fuera de temporada: `/?season=christmas`. Fechas en `src/config/season.ts`.
- Interacción: arrastrar para girar, tocar las esferas (cambian de color), tocar la estrella (mensaje de felicitación) y botón para encender o apagar las luces.
- Dedicatorias para compartir: botón "Dedica este árbol" → De parte de / Para / Mensaje → genera un enlace (`/navidad?de=…&para=…&msg=…`) y una tarjeta con código QR descargable (PNG 1080×1350, ideal para historias de Instagram). Quien abre el enlace ve un regalo 🎁 que al abrirse muestra el mensaje y pone música. El mensaje viaja solo en el enlace; no se guarda en ningún servidor.
- Música navideña tipo caja musical generada en el navegador (villancicos de dominio público: Jingle Bells y We Wish You a Merry Christmas), con botón para pausar.
- Cuenta regresiva a Navidad (días/horas/min/seg, hora local del visitante). El 25 muestra "¡Hoy es Navidad!" y del 26 al 31 cuenta hacia Año Nuevo.
- Luces realistas: ~150 focos en dos cables con brillo (bloom), parpadeo irregular y luz que tiñe el follaje.
- Para ajustar tamaños, colores, cantidad de luces o intensidad del brillo, edita `src/components/christmas/treeConfig.ts`.
