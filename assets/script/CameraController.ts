const { ccclass, property } = cc._decorator;

@ccclass
export default class CameraController extends cc.Component {

    // 拖入你的瑪利歐節點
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
        // 記錄相機初始的 Y 軸位置
        this.fixedY = this.node.y;
    }

    // 💡 使用 lateUpdate 確保在主角物理移動計算完後，相機才進行跟隨，畫面才不會抖動
    lateUpdate(dt: number) {
        if (!this.playerNode) return;

        // 目標 X 位置就是主角目前的 X 位置
        let targetX = this.playerNode.x;

        // 限制相機的水平移動範圍，不超出地圖邊界
        targetX = cc.misc.clampf(targetX, this.minX, this.maxX);

        // 使用線性插值（lerp）讓相機平滑移動
        let currentX = cc.misc.lerp(this.node.x, targetX, this.smoothSpeed);

        // 更新相機位置（保持 Y 和 Z 軸不變）
        this.node.x = currentX;
    }
}