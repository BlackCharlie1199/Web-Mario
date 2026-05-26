const { ccclass, property } = cc._decorator;

@ccclass
export default class GameManager extends cc.Component {

    // 💡 1. 加回 Loading Panel 的屬性格子！
    @property(cc.Node)
    loadingPanel: cc.Node = null;

    @property(cc.AudioClip)
    bgm: cc.AudioClip = null; 

    @property(cc.Float)
    gravity: number = -500

    onLoad() {
        let physicsManager = cc.director.getPhysicsManager();
        physicsManager.enabled = true; 
        physicsManager.gravity = cc.v2(0, this.gravity); 
        //physicsManager.debugDrawFlags = cc.PhysicsManager.DrawBits.e_shapeBit;

        // 💡 2. 遊戲一開始，強制顯示黑幕並設定為完全不透明
        if (this.loadingPanel) {
            this.loadingPanel.active = true;
            this.loadingPanel.opacity = 255;
        }
    }

    start() {
        cc.director.getPhysicsManager().enabled = false;

        cc.tween(this.node)
            .delay(1.0) // 💡 停頓 1 秒 (你也可以依喜好改成 2.0 秒)
            .call(() => {
                
                // 💡 3. 時間到！把黑幕關掉，讓遊戲畫面現身！
                if (this.loadingPanel) {
                    this.loadingPanel.active = false; 
                }

                cc.director.getPhysicsManager().enabled = true;

                if (this.bgm) {
                    cc.audioEngine.playMusic(this.bgm, true);
                }
            })
            .start();
    }
}