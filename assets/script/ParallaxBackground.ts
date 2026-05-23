const { ccclass, property } = cc._decorator;

@ccclass
export default class ParallaxBackground extends cc.Component {

    @property(cc.Node)
    cameraNode: cc.Node = null; // 綁定跟隨的攝影機

    // 💡 視差比例 (魔法參數)：
    // 1.0 = 死死跟著相機 (適合天空)
    // 0.5 = 移動速度只有相機的一半 (適合遠山，製造景深)
    // 0.0 = 黏在地板上不動 (適合前景草地)
    @property(cc.Float)
    parallaxRatio: number = 0.5; 

    private startX: number = 0;
    private startCameraX: number = 0;

    start() {
        // 紀錄遊戲一開始時，背景和相機的初始位置
        this.node.zIndex = -100;
        this.startX = this.node.x;
        if (this.cameraNode) {
            this.startCameraX = this.cameraNode.x;
        }
    }

    // 💡 用 lateUpdate 確保在相機移動「之後」才計算，畫面絕對不抖動
    lateUpdate() {
        if (!this.cameraNode) return;

        // 計算相機目前往前走了多遠
        let cameraTravelDist = this.cameraNode.x - this.startCameraX;

        // 背景要跟著走多遠？ = 相機移動距離 * 視差比例
        this.node.x = Math.round(this.startX + (cameraTravelDist * this.parallaxRatio));
    }
}