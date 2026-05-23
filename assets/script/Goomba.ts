const { ccclass, property } = cc._decorator;

@ccclass
export default class Enemy extends cc.Component {

    @property(cc.Float)
    moveSpeed: number = -100; // 預設往左走 (負數)

    @property(cc.SpriteFrame)
    deadSprite: cc.SpriteFrame = null;

    @property(cc.AudioClip)
    dieSound: cc.AudioClip = null;

    private rb: cc.RigidBody = null;
    public isDead: boolean = false;

    onLoad() {
        this.rb = this.getComponent(cc.RigidBody);
        
        // 遊戲一開始，就給敵人一個初始的移動速度
        this.rb.linearVelocity = cc.v2(this.moveSpeed, 0);
    }

    onBeginContact(contact: cc.PhysicsContact, selfCollider: cc.PhysicsCollider, otherCollider: cc.PhysicsCollider) {

        if (this.isDead) return;
        
        // 情況 A：如果碰到的是瑪利歐
        if (otherCollider.node.name === "Player") {
            // 腳底座標 = 中心座標 - 碰撞框高度的一半
            let marioCollider = otherCollider.getComponent(cc.PhysicsBoxCollider);
            let marioFootY = otherCollider.node.convertToWorldSpaceAR(cc.v2(0, 0)).y - (marioCollider.size.height / 2);
            let marioFootX = otherCollider.node.convertToWorldSpaceAR(cc.v2(0, 0)).x - (marioCollider.size.width / 2);

            // 頭頂座標 = 中心座標 + 碰撞框高度的一半
            let enemyCollider = selfCollider.getComponent(cc.PhysicsBoxCollider);
            let enemyY = this.node.convertToWorldSpaceAR(cc.v2(0, 0)).y;
            let enemyX = this.node.convertToWorldSpaceAR(cc.v2(0, 0)).x;
            
            if (marioFootY > enemyY - 4) {
                this.isDead = true;
                if (this.dieSound) {
                    cc.audioEngine.playEffect(this.dieSound, false);
                }

                // 2. 給瑪利歐一個往上彈的力量
                let playerRb = otherCollider.node.getComponent(cc.RigidBody);
                if (playerRb) {
                    playerRb.linearVelocity = cc.v2(playerRb.linearVelocity.x, 200); 
                }

                this.scheduleOnce(() => {
                    this.rb.linearVelocity = cc.v2(0, 0); 
                    this.rb.type = cc.RigidBodyType.Static; // 變靜態免疫重力
                    selfCollider.enabled = false; // 變成幽靈
                    
                    // 換成扁掉的圖片
                    let sprite = this.getComponent(cc.Sprite);
                    if (sprite && this.deadSprite) {
                        sprite.spriteFrame = this.deadSprite;
                    }
                }, 0);

                this.scheduleOnce(() => {
                    this.node.destroy();
                }, 0.5);

            } else {
                // 如果不是從上面踩，那就是從側面或下面撞到 -> 瑪利歐受傷！
                console.log("啊！瑪利歐受傷了！");
                
                // TODO: 瑪利歐死亡或變小的邏輯
                contact.disabled = true; 
                
                // 💡 關鍵 2：通知瑪利歐身上的腳本，他受傷了！
                let playerCtrl = otherCollider.node.getComponent("PlayerController");
                if (playerCtrl) {
                    playerCtrl.hitByEnemy();
                }
            }
        } 
        // 情況 B：如果碰到的是牆壁或水管 (不是玩家，也不是地板)
        else if (otherCollider.node.name !== "Mushroom") {
            
            // 透過物理引擎的法向量 (Normal) 判斷是不是撞到垂直的牆壁
            let normal = contact.getWorldManifold().normal;
            if (normal.x !== 0) {
                // 如果撞到牆壁，就反轉速度，讓牠回頭走！
                this.moveSpeed *= -1;
                this.rb.linearVelocity = cc.v2(this.moveSpeed, this.rb.linearVelocity.y);
                this.node.scaleX *= -1; // 順便把圖片水平翻轉
            }
        }
    }
}