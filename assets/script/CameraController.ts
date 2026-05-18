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
        // 記錄相機初始的 Y 軸位置
        this.fixedY = this.node.y;

        // 💡 新增：取得相機組件，並讀取你設定的縮放倍率 (Zoom Ratio)
        let camera = this.getComponent(cc.Camera);
        let zoom = camera ? camera.zoomRatio : 1;

        // 💡 修正：計算在縮放狀態下，螢幕「實際看得到」的半個寬度
        // 如果螢幕是 960，Zoom=2，那實際看到的寬度只有 480，半寬就是 240
        let halfVisibleWidth = (cc.winSize.width / 2) / zoom;
        
        // 邊界設定為這個新的半寬
        this.minX = halfVisibleWidth;

        // 右邊界同理，自動扣掉這個新的半寬 (這裡 2000 是地圖總寬度，可依你實際地圖大小微調)
        this.maxX = 2000 - halfVisibleWidth; 
    }

    // 💡 lateUpdate 確保物理計算完後相機才跟隨，畫面不抖動
    lateUpdate(dt: number) {
        if (!this.playerNode) return;

        // 💡 新增：取得相機組件，並讀取你設定的縮放倍率 (Zoom Ratio)
        // 這一段也可以搬到 start() 裡做一次就好，這裡為了完整呈現寫在一起
        let camera = this.getComponent(cc.Camera);
        let zoom = camera ? camera.zoomRatio : 1;

        // 💡 修正 1：計算在縮放狀態下，螢幕「實際看得到」的半個高度
        // 如果螢幕高 640，Zoom=2，那實際看到的高度只有 320，半高就是 160
        let halfVisibleHeight = (cc.winSize.height / 2) / zoom;
        
        // 💡 修正 2：定義垂直邊界。請依你地圖實際高度微調數值
        // 這裡設定底邊界為：畫面的底端 (假設地圖從 Y=0 開始)
        let minY = halfVisibleHeight;
        
        // 頂邊界同理，扣掉这个新的半高 (這裡假設地圖總高度是 1000)
        let maxY = 1000 - halfVisibleHeight; 

        // 💡 修正 3：讓 Camera 同時跟隨玩家的 X 和 Y！
        let targetX = this.playerNode.x;
        let targetY = this.playerNode.y;

        // 💡 修正 4：對 X 和 Y 軸都加上限制 (Clamping)！
        // X 軸限制 (保留原本你計算好的 minX/maxX，這裡簡化展示)
        targetX = cc.misc.clampf(targetX, this.minX, this.maxX);
        
        // Y 軸限制，防止看到地圖底部下方或地圖上方！
        targetY = cc.misc.clampf(targetY, minY, maxY);

        // 💡 修正 5：平滑移動到這個新的受限位置！
        let currentX = cc.misc.lerp(this.node.x, targetX, this.smoothSpeed);
        let currentY = cc.misc.lerp(this.node.y, targetY, this.smoothSpeed);

        // 套用受限後的座標
        this.node.x = currentX;
        this.node.y = currentY; 
    }
}