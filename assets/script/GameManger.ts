const { ccclass, property } = cc._decorator;

@ccclass
export default class GameManager extends cc.Component {

    @property(cc.Node)
    loadingPanel: cc.Node = null;

    @property(cc.AudioClip)
    bgm: cc.AudioClip = null; 

    @property(cc.Float)
    gravity: number = -600

    onLoad() {
        let physicsManager = cc.director.getPhysicsManager();
        // 💡 關鍵修復 1：一開始必須是 true！讓 TilemapCollider 順利鋪設物理地板！
        physicsManager.enabled = true; 
        physicsManager.gravity = cc.v2(0, this.gravity); 

        // for debugiging
        physicsManager.debugDrawFlags = cc.PhysicsManager.DrawBits.e_shapeBit;

        if (this.loadingPanel) {
            this.loadingPanel.active = true;
            this.loadingPanel.opacity = 255; 
        }
    }

    start() {
        // 💡 關鍵修復 2：等大家都出生完畢了，才在這裡瞬間凍結物理世界！
        cc.director.getPhysicsManager().enabled = false;

        // 開始 2 秒黑幕倒數
        cc.tween(this.node)
            .delay(2.0) 
            .call(() => {
                if (this.loadingPanel) {
                    this.loadingPanel.active = false; 
                }

                // 💡 解凍：黑幕消失，恢復物理引擎，瑪利歐就可以正常活動了！
                cc.director.getPhysicsManager().enabled = true;

                if (this.bgm) {
                    cc.audioEngine.playMusic(this.bgm, true);
                }
            })
            .start();
    }
}