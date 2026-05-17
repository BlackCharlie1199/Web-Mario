const { ccclass, property } = cc._decorator;

@ccclass
export default class QuestionBlock extends cc.Component {

    // 用來接收我們剛剛做的蘑菇模具 (Prefab)
    @property(cc.Prefab)
    mushroomPrefab: cc.Prefab = null; 

    // 用來接收敲完之後變成的「空方塊(褐色磚塊)」圖片
    @property(cc.SpriteFrame)
    emptyBlockSprite: cc.SpriteFrame = null; 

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
                
                // 1. 播放往上彈的動畫 (利用 cc.tween)
                cc.tween(this.node)
                    .by(0.1, { y: 10 })  // 花 0.1 秒往上移動 10 像素
                    .by(0.1, { y: -10 }) // 花 0.1 秒往下回到原位
                    .start();
                
                // 2. 換成空方塊的圖片
                let sprite = this.getComponent(cc.Sprite);
                if (sprite && this.emptyBlockSprite) {
                    sprite.spriteFrame = this.emptyBlockSprite;
                }
                
                // 3. 生成超級蘑菇
                if (this.mushroomPrefab) {
                    // 用 instantiate 將預製體實體化
                    let mushroom = cc.instantiate(this.mushroomPrefab);
                    
                    // 把蘑菇的座標設定在方塊的正上方
                    mushroom.setPosition(this.node.x, this.node.y + this.node.height);
                    
                    // 將蘑菇加入到場景中 (跟方塊放在同一個父節點下)
                    this.node.parent.addChild(mushroom);
                }
            }
        }
    }
}