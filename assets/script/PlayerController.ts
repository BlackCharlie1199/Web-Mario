const { ccclass, property } = cc._decorator;

@ccclass
export default class PlayerController extends cc.Component {

    // 移動速度與跳躍力量
    @property(cc.Float)
    moveSpeed: number = 300;

    @property(cc.Float)
    jumpForce: number = 600;

    // 鍵盤狀態記錄
    private leftDown: boolean = false;
    private rightDown: boolean = false;
    
    // 是否在地面上（防止無限跳躍）
    private isGrounded: boolean = false;

    // 剛體組件引用
    private rb: cc.RigidBody = null;

    onLoad() {
        this.rb = this.getComponent(cc.RigidBody);

        // 註冊鍵盤事件監聽
        cc.systemEvent.on(cc.SystemEvent.EventType.KEY_DOWN, this.onKeyDown, this);
        cc.systemEvent.on(cc.SystemEvent.EventType.KEY_UP, this.onKeyUp, this);
    }

    onDestroy() {
        // 取消註冊監聽，避免記憶體洩漏
        cc.systemEvent.off(cc.SystemEvent.EventType.KEY_DOWN, this.onKeyDown, this);
        cc.systemEvent.off(cc.SystemEvent.EventType.KEY_UP, this.onKeyUp, this);
    }

    // 按下按鍵
    onKeyDown(event: cc.Event.EventKeyboard) {
        switch (event.keyCode) {
            case cc.macro.KEY.a:
            case cc.macro.KEY.left:
                this.leftDown = true;
                this.node.scaleX = -1; // 水平翻轉角色朝向左邊
                break;
            case cc.macro.KEY.d:
            case cc.macro.KEY.right:
                this.rightDown = true;
                this.node.scaleX = 1;  // 朝向右邊
                break;
            case cc.macro.KEY.w:
            case cc.macro.KEY.space:
                // 只有在地面上時才能跳躍
                if (this.isGrounded) {
                    this.jump();
                }
                break;
        }
    }

    // 放開按鍵
    onKeyUp(event: cc.Event.EventKeyboard) {
        switch (event.keyCode) {
            case cc.macro.KEY.a:
            case cc.macro.KEY.left:
                this.leftDown = false;
                break;
            case cc.macro.KEY.d:
            case cc.macro.KEY.right:
                this.rightDown = false;
                break;
        }
    }

    jump() {
        // 給予剛體一個向上的線速度（Linear Velocity）
        let velocity = this.rb.linearVelocity;
        velocity.y = this.jumpForce;
        this.rb.linearVelocity = velocity;
        
        // 跳躍後暫時設為不在地面
        this.isGrounded = false;
    }

    update(dt: number) {
        // 取得目前的物理速度
        let velocity = this.rb.linearVelocity;

        // 根據按鍵計算水平速度
        if (this.leftDown) {
            velocity.x = -this.moveSpeed;
        } else if (this.rightDown) {
            velocity.x = this.moveSpeed;
        } else {
            velocity.x = 0; // 沒按鍵時水平煞車
        }

        // 將計算後的速度指定回剛體
        this.rb.linearVelocity = velocity;
    }

    // 💡 2D 物理引擎碰撞回呼：當碰觸到地面（Static 靜態牆壁/地面）時觸發
    onBeginContact(contact: cc.PhysicsContact, selfCollider: cc.PhysicsCollider, otherCollider: cc.PhysicsCollider) {
        this.isGrounded = true;
    }
}