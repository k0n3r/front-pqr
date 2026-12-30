const fs = require('fs');
const path = require('path');

/**
 * Genera el index.html de una entrada con su <script> y su <link>, en rutas relativas y con el
 * hash de la compilación en la URL para invalidar la caché del navegador.
 * Reemplaza a html-webpack-plugin, cuyo minificador (html-minifier-terser) no tiene versión sin
 * vulnerabilidades. La plantilla es HTML estático: no admite expresiones.
 */
class HtmlPagePlugin {
    constructor({template, filename, entry}) {
        this.template = template;
        this.filename = filename;
        this.entry = entry;
    }

    apply(compiler) {
        const {Compilation, sources} = compiler.webpack;
        const name = HtmlPagePlugin.name;
        const template = path.resolve(compiler.context, this.template);

        compiler.hooks.thisCompilation.tap(name, compilation => {
            compilation.fileDependencies.add(template);

            // Antes de OPTIMIZE_HASH: ahí webpack reemplaza los [contenthash] ya escritos en el HTML
            compilation.hooks.processAssets.tap(
                {name, stage: Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_INLINE},
                () => {
                    const html = this.render(fs.readFileSync(template, 'utf8'), this.buildTags(compilation));
                    compilation.emitAsset(this.filename, new sources.RawSource(html));
                }
            );
        });
    }

    buildTags(compilation) {
        const files = compilation.entrypoints.get(this.entry).getFiles();
        const root = path.posix.relative(path.posix.dirname(this.filename), '.');
        const toUrl = file => `${path.posix.join(root, file)}?${compilation.hash}`;

        return [
            ...files.filter(file => file.endsWith('.js')).map(file => `<script defer="defer" src="${toUrl(file)}"></script>`),
            ...files.filter(file => file.endsWith('.css')).map(file => `<link href="${toUrl(file)}" rel="stylesheet">`),
        ].join('');
    }

    render(template, tags) {
        if (!template.includes('</head>')) {
            throw new Error(`Template without </head>: ${this.template}`);
        }

        return template
            .replace('</head>', () => `${tags}</head>`)
            .replace(/>\s+</g, '><')
            .trim();
    }
}

module.exports = HtmlPagePlugin;
