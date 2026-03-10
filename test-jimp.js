const { Jimp, intToRGBA, rgbaToInt } = require('jimp');

async function run() {
    try {
        console.log("Reading...");
        // Assuming fekstruk.jpeg exists
        const originalImage = new Jimp({ width: 800, height: 800, color: 0xFFFFFFFF });

        console.log("Scale to fit...");
        originalImage.scaleToFit(800, 800);

        console.log("Quality...");
        originalImage.quality(95);

        console.log("Get buffer...");
        const compressedBuffer = await originalImage.getBuffer("image/jpeg");

        console.log("Read compressed...");
        const resavedImage = await Jimp.read(compressedBuffer);

        console.log("New Jimp...");
        const width = originalImage.bitmap.width;
        const height = originalImage.bitmap.height;
        const elaImage = new Jimp({ width, height, color: 0x000000FF });

        console.log("Get pixel color...");
        const px1 = originalImage.getPixelColor(0, 0);
        const px2 = resavedImage.getPixelColor(0, 0);

        console.log("Int to RGBA...");
        const c1 = intToRGBA(px1);

        console.log("RGBA to int...");
        const elaColor = rgbaToInt(255, 255, 255, 255);

        console.log("Set pixel color...");
        elaImage.setPixelColor(elaColor, 0, 0);

        console.log("Done");
    } catch (e) {
        console.error("FAIL:", JSON.stringify(e, null, 2));
    }
}
run();
