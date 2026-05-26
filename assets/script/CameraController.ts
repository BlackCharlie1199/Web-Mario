const { ccclass, property } = cc._decorator;

@ccclass
export default class CameraController extends cc.Component {

    @property(cc.Node)
    playerNode: cc.Node = null;

    @property(cc.Float)
    smoothSpeed: number = 0.1;

    @property(cc.Float)
    minX: number = 0;

    @property(cc.Float)
    mapWidth: number = 1920;

    // 💡 關鍵修復 1：宣告類別成員變數，讓 start 和 lateUpdate 都能共享正確的 maxX！
    private maxX: number = 0;
    private fixedY: number = 0;

    start() {
        this.fixedY = this.node.y;

        let camera = this.getComponent(cc.Camera);
        if (camera) {
            // 💡 關鍵修復 2：用程式碼強制把相機背景換成經典的「瑪利歐像素天空藍」！
            // 這樣你就不用在編輯器裡手動調顏色了，一勞永逸！
            camera.backgroundColor = cc.color(92, 148, 252); 
        }

        let zoom = camera ? camera.zoomRatio : 1;
        let halfVisibleWidth = (cc.winSize.width / 2) / zoom;
        let halfVisibleHeight = (cc.winSize.height / 2) / zoom; 
        
        this.minX = halfVisibleWidth;
        
        // 💡 關鍵修復 3：計算出絕對不可以超越的相機 X 軸極限值
        this.maxX = this.mapWidth - halfVisibleWidth; 

        let minY = halfVisibleHeight;
        let maxY = this.mapWidth - halfVisibleHeight;

        if (this.playerNode) {
            let targetX = cc.misc.clampf(this.playerNode.x, this.minX, this.maxX);
            let targetY = cc.misc.clampf(this.playerNode.y, minY, maxY);
            this.node.x = targetX;
            this.node.y = targetY;
        }
    }

    lateUpdate(dt: number) {
        if (!this.playerNode) return;

        let targetX = this.playerNode.x;
        
        // 💡 關鍵修復 4：這裡必須嚴格限制在 this.maxX，相機才不會露出右邊黑邊！
        targetX = cc.misc.clampf(targetX, this.minX, this.maxX);

        let currentX = cc.misc.lerp(this.node.x, targetX, this.smoothSpeed);

        this.node.x = currentX; 
        this.node.y = this.fixedY; 
    }
}