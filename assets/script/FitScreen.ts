const { ccclass, property } = cc._decorator;

@ccclass
export default class FitScreen extends cc.Component {

    start() {
        // 💡 1. 取得目前遊戲視窗（Camera 看得到）的真實設計寬高
        let screenWidth = cc.winSize.width;
        let screenHeight = cc.winSize.height;

        // 💡 2. 取得這張背景圖片「原本」的真實寬高
        let imageWidth = this.node.width;
        let imageHeight = this.node.height;

        // 💡 3. 計算「圖片要放大/縮小多少倍」才能剛好填滿螢幕
        let scaleX = screenWidth / imageWidth;
        let scaleY = screenHeight / imageHeight;

        // 💡 4. 為了防止圖片被拉伸變形，我們取最大值進行「等比例縮放」
        // 這樣圖片會完美包覆整個相機畫面，而且絕對不變形！
        let perfectScale = Math.max(scaleX, scaleY);

        // 💡 5. 套用縮放比例
        this.node.scale = perfectScale;

        console.log(`✨ 背景自動縮放成功！完美對齊相機尺寸：${screenWidth}x${screenHeight}`);
    }
}