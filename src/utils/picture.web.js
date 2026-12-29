const SCALE = 3;

async function toDataUrl(url) {
    const blob = await (await fetch(url)).blob();
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}

// view-shot needs one more package on the web, so here the browser draws the page itself:
// an svg with the view and all its styles and fonts, saved as a png
export async function sharePicture(view, { width, height }) {
    const rules = [...document.styleSheets].flatMap((sheet) => [...sheet.cssRules]).map((rule) => rule.cssText);
    let css = rules.join("\n");
    // what is data already stays, and the Content-Security-Policy doesn't allow to load it
    for (const [, url] of css.matchAll(/url\("(?!data:)(.+?)"\)/g)) css = css.replace(url, await toDataUrl(url));

    const html = new XMLSerializer().serializeToString(view);
    const image = new Image();
    image.src = "data:image/svg+xml," + encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width * SCALE}" height="${height * SCALE}" viewBox="0 0 ${width} ${height}">
            <style><![CDATA[${css}]]></style>
            <foreignObject width="${width}" height="${height}">${html}</foreignObject>
        </svg>`
    );
    await image.decode();

    const canvas = document.createElement("canvas");
    canvas.width = width * SCALE;
    canvas.height = height * SCALE;
    canvas.getContext("2d").drawImage(image, 0, 0);

    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = "habit-week.png";
    link.click();
}
