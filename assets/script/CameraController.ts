const { ccclass, property } = cc._decorator;

@ccclass
export default class CameraController extends cc.Component {

    // 拖入你的瑪利歐節點 (保留你本來的命名)
    @property(cc.Node)
    playerNode: cc.Node = null;

    // 相機移動的平滑度（數值越小越平滑，1 代表瞬間跟隨）
    @property(cc.Float)
    smoothSpeed: number = 0.1;

    // 地圖的左邊界與右邊界（防止相機看到地圖外的黑邊）
    @property(cc.Float)
    minX: number = 0;

    @property(cc.Float)
    maxX: number = 2000;

    // 相機原本的固定 Y 軸高度（瑪利歐通常只需要水平滾動）
    private fixedY: number = 0;

    start() {
        this.fixedY = this.node.y;

        let camera = this.getComponent(cc.Camera);
        let zoom = camera ? camera.zoomRatio : 1;

        let halfVisibleWidth = (cc.winSize.width / 2) / zoom;
        let halfVisibleHeight = (cc.winSize.height / 2) / zoom; // 💡 算出半高
        
        this.minX = halfVisibleWidth;
        this.maxX = 2000 - halfVisibleWidth; 

        let minY = halfVisibleHeight;
        let maxY = 1000 - halfVisibleHeight;

        // 💡 關鍵修復：遊戲一開始，強迫攝影機「瞬間」對齊瑪利歐！不要慢慢滑！
        if (this.playerNode) {
            let targetX = cc.misc.clampf(this.playerNode.x, this.minX, this.maxX);
            let targetY = cc.misc.clampf(this.playerNode.y, minY, maxY);
            this.node.x = targetX;
            this.node.y = targetY;
        }
    }

    // 💡 lateUpdate 確保物理計算完後相機才跟隨，畫面不抖動
lateUpdate(dt: number) {
        if (!this.playerNode) return;

        let camera = this.getComponent(cc.Camera);
        let zoom = camera ? camera.zoomRatio : 1;

        let halfVisibleWidth = (cc.winSize.width / 2) / zoom;

        // 💡 修正 1：我們現在只需要管 X 軸 (左右)！
        let targetX = this.playerNode.x;
        
        // 確保相機左右不會看到地圖外黑邊
        targetX = cc.misc.clampf(targetX, this.minX, this.maxX);

        // 平滑移動 X 軸
        let currentX = cc.misc.lerp(this.node.x, targetX, this.smoothSpeed);

        // 💡 修正 2：套用 X 軸座標。Y 軸則永遠鎖死在 start() 記錄的 fixedY (初始高度)！
        this.node.x = currentX; 
        this.node.y = this.fixedY; // 絕對不准上下移動！
    }
}