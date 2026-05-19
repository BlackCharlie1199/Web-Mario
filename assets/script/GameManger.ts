const { ccclass, property } = cc._decorator;

@ccclass
export default class GameManager extends cc.Component {

    @property(cc.AudioClip)
    bgm: cc.AudioClip = null;

    onLoad() {
        // 1. 啟用物理引擎（規格書要求物理特性與重力）
        let physicsManager = cc.director.getPhysicsManager();
        physicsManager.enabled = true;

        // 2. 設定重力大小（根據瑪利歐的跳躍手感調整，預設 y 軸向下 640 左右）
        physicsManager.gravity = cc.v2(0, -600);

        // 3. （選填）開啟物理除錯繪製線，方便在開發時看到碰撞邊框
        // physicsManager.debugDrawFlags = cc.PhysicsManager.DrawBits.e_shapeBit;

        if (this.bgm) {
            cc.audioEngine.playMusic(this.bgm, true);
        }

    }
}