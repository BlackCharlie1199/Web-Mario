const { ccclass, property } = cc._decorator;

@ccclass
export default class Mushroom extends cc.Component {

    @property(cc.Float)
    moveSpeed: number = 50;

    onLoad() {
        // 蘑菇一出生，就給它一個往右滑動的速度 (經典瑪利歐設定)
        let rb = this.getComponent(cc.RigidBody);
        if (rb) {
            rb.linearVelocity = cc.v2(this.moveSpeed, 0); // 100 是往右的速度，可以自己調整
        }
    }

    onBeginContact(contact: cc.PhysicsContact, selfCollider: cc.PhysicsCollider, otherCollider: cc.PhysicsCollider) {
        
        // 檢查碰到蘑菇的人是不是瑪利歐 (Player)
        if (otherCollider.node.name === "Player") {
            
            // 💡 關鍵 1：取消物理碰撞！這樣瑪利歐就不會被蘑菇卡住或把蘑菇撞飛
            contact.disabled = true; 

            let playerCtrl = otherCollider.node.getComponent("PlayerController");

            // TODO: 之後在這裡加入「讓瑪利歐變大」的程式碼
            if (playerCtrl) {
                playerCtrl.growUp();
            }
            
            // 💡 關鍵 2：蘑菇被吃掉了，所以要把這個節點消滅
            this.node.destroy();
        } else if (otherCollider.node.name === "Goomba") {
            contact.disabled = true;
        } else {
            let normal = contact.getWorldManifold().normal;
            
            // 💡 如果 normal.x 不等於 0，代表撞到了「垂直的牆壁」
            if (normal.x !== 0) {
                // 將蘑菇的速度正負號反轉！
                this.moveSpeed *= -1; 
                
                // 重新賦予剛體反向的速度 (注意 Y 軸要保留原本的速度，這樣才不會影響它掉落)
                this.getComponent(cc.RigidBody).linearVelocity = cc.v2(this.moveSpeed, this.getComponent(cc.RigidBody).linearVelocity.y);
            }
        }
    }
}