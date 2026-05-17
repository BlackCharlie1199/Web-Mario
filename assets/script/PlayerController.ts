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
    
    private anim: cc.Animation = null;
    private currentAnim: string = ""; // 記錄目前正在播哪一個動畫，避免重複播放

    onLoad() {
        this.rb = this.getComponent(cc.RigidBody);

        this.anim = this.getComponent(cc.Animation);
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

    playAnimation(animName: string) {
        // 如果現在已經在播這個動畫了，就不要重新開始，不然會卡幀
        if (this.currentAnim === animName) return;
        
        this.currentAnim = animName;
        this.anim.play(animName); // 播放對應名稱的 Clip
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

        if (!this.isGrounded) {
            // 1. 如果在半空中 -> 播放跳躍
            this.playAnimation("mario_jump");
        } else if (velocity.x !== 0) {
            // 2. 如果在地上，且有水平速度 -> 播放走路
            this.playAnimation("mario_walk");
        } else {
            // 3. 如果在地上，且沒在移動 -> 播放靜止站立
            this.playAnimation("mario_idle");
        }

        // 將計算後的速度指定回剛體
        this.rb.linearVelocity = velocity;
    }

    // 2D 物理引擎碰撞回呼
    onBeginContact(contact: cc.PhysicsContact, selfCollider: cc.PhysicsCollider, otherCollider: cc.PhysicsCollider) {
        
        // 取得物理引擎計算出的真實「碰撞接觸點」陣列
        let contactPoints = contact.getWorldManifold().points;
        
        if (contactPoints.length > 0) {
            // 取第一個接觸點 (這是一個世界座標 World Position)
            let point = contactPoints[0];
            
            // 將瑪利歐的中心點座標也轉換為世界座標，這樣才能在同一個基準上比較
            let marioWorldY = this.node.convertToWorldSpaceAR(cc.v2(0, 0)).y;
            
            // 如果瑪利歐的中心點「高於」碰撞點，代表碰撞發生在他的下半身（腳底踩到東西）
            if (marioWorldY > point.y) {
                this.isGrounded = true;
            }
        }
    }
}