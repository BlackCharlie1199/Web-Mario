const { ccclass, property } = cc._decorator;

@ccclass
export default class QuestionBlock extends cc.Component {

    // 用來接收我們剛剛做的蘑菇模具 (Prefab)
    @property(cc.Prefab)
    mushroomPrefab: cc.Prefab = null; 

    // 用來接收敲完之後變成的「空方塊(褐色磚塊)」圖片
    @property(cc.SpriteFrame)
    emptyBlockSprite: cc.SpriteFrame = null; 

    @property(cc.AudioClip)
    hitSound: cc.AudioClip = null;

    private isHit: boolean = false; // 記錄是否已經被敲過

    onBeginContact(contact: cc.PhysicsContact, selfCollider: cc.PhysicsCollider, otherCollider: cc.PhysicsCollider) {
        // 如果已經被敲過，就不再有反應
        if (this.isHit) return;

        // 確保是瑪利歐 (Player) 撞到它
        if (otherCollider.node.name === "Player") {
            
            // 判斷瑪利歐是否從「下方」撞擊
            // 將瑪利歐與方塊的 Y 座標轉換為世界絕對座標來比較
            let marioWorldY = otherCollider.node.convertToWorldSpaceAR(cc.v2(0, 0)).y;
            let blockWorldY = this.node.convertToWorldSpaceAR(cc.v2(0, 0)).y;
            
            // 如果瑪利歐的中心點比方塊的中心點還要低，就是從下面頂的！
            if (marioWorldY < blockWorldY) {
                this.isHit = true;
                if (this.hitSound) {
                    cc.audioEngine.playEffect(this.hitSound, false);
                }
                
                // 1. 播放往上彈的動畫 
                cc.tween(this.node)
                    .by(0.1, { y: 10 })  
                    .by(0.1, { y: -10 }) 
                    .call(() => {
                        // 💡 關鍵修復：把它們全部放進 call() 裡面！
                        // 確保方塊「完全回到原位後」，才開始換圖跟長香菇！

                        // 2. 換成空方塊的圖片
                        let sprite = this.getComponent(cc.Sprite);
                        if (sprite && this.emptyBlockSprite) {
                            sprite.spriteFrame = this.emptyBlockSprite;
                        }
                        
                        // 3. 經典蘑菇出土動畫！
                        if (this.mushroomPrefab) {
                            let mushroom = cc.instantiate(this.mushroomPrefab);
                            
                            // 💡 修正：讓蘑菇精準出生在方塊的「正中心」(不要 -3！)
                            mushroom.setPosition(this.node.x, this.node.y);
                            
                            // 先把蘑菇的物理關掉變成「靜態」
                            let mushroomRb = mushroom.getComponent(cc.RigidBody);
                            if (mushroomRb) {
                                mushroomRb.type = cc.RigidBodyType.Static;
                            }
                            
                            this.node.parent.addChild(mushroom);
                            
                            // 把圖層設定在方塊「後面」
                            mushroom.zIndex = this.node.zIndex - 1;

                            // 蘑菇緩慢往上升，升完再開始跑！
                            cc.tween(mushroom)
                                .by(1, { y: this.node.height }) 
                                .call(() => {
                                    mushroom.zIndex = this.node.zIndex + 1;
                                    let mushroomScript = mushroom.getComponent("Mushroom");
                                    if (mushroomScript) {
                                        mushroomScript.startMoving();
                                    }
                                })
                                .start();
                        }
                    })
                    .start(); // 啟動方塊的彈跳動畫
            }
        }
    }
}