import UIManager from "./UIManager";
const { ccclass, property } = cc._decorator;

enum KoopaState {
    WALKING,
    SHELL_IDLE,
    SHELL_SLIDING
}

@ccclass
export default class Koopa extends cc.Component {

    @property(cc.Float)
    walkSpeed: number = 40; 

    @property(cc.Float)
    slideSpeed: number = 150; 

    // 💡 1. 改用字串來記錄你在編輯器裡做好的動畫名稱 (Animation Clip Name)
    @property(cc.String)
    walkAnimName: string = "Koopa_Walk";

    @property(cc.String)
    shellIdleAnimName: string = "Koopa_Shell_Idle";

    @property(cc.String)
    shellSlideAnimName: string = "Koopa_Shell_Slide";

    @property(cc.AudioClip)
    stompSound: cc.AudioClip = null; 

    @property(cc.AudioClip)
    kickSound: cc.AudioClip = null; 

    private currentScaleX: number = 1;
    private currentState: KoopaState = KoopaState.WALKING;
    private rb: cc.RigidBody = null;
    
    // 💡 2. 新增一個變數用來快取動畫組件
    private anim: cc.Animation = null; 

    onLoad() {
        this.rb = this.getComponent(cc.RigidBody);
        this.anim = this.getComponent(cc.Animation); // 💡 取得身上的 Animation 組件
        this.currentScaleX = this.node.scaleX;
    }

    start() {
        if (this.rb) {
            this.rb.linearVelocity = cc.v2(-this.walkSpeed, 0);
        }
        // 💡 3. 遊戲一開始，播放走路動畫
        this.playAnim(this.walkAnimName);
    }

    onBeginContact(contact: cc.PhysicsContact, selfCollider: cc.PhysicsCollider, otherCollider: cc.PhysicsCollider) {
        if (otherCollider.node.name === "Mushroom") {
            contact.disabled = true;
            return;
        } else if (otherCollider.node.name === "Player") {
            contact.disabled = true;
            let marioFootY = otherCollider.node.convertToWorldSpaceAR(cc.v2(0, 0)).y;
            let koopaTopY = this.node.convertToWorldSpaceAR(cc.v2(0, 0)).y;
            let playerRb = otherCollider.node.getComponent(cc.RigidBody);

            let marioVelocityY = playerRb ? playerRb.linearVelocity.y : 0;

            if (marioFootY > koopaTopY + 4 && marioVelocityY <= 0) {
                if (playerRb) playerRb.linearVelocity = cc.v2(playerRb.linearVelocity.x, 250);

                if (this.currentState === KoopaState.WALKING) {
                    this.changeToShellIdle();
                } else if (this.currentState === KoopaState.SHELL_IDLE) {
                    let kickDirection = (otherCollider.node.x < this.node.x) ? 1 : -1;
                    this.changeToShellSliding(kickDirection);
                } else if (this.currentState === KoopaState.SHELL_SLIDING) {
                    this.changeToShellIdle();
                }
            } else if (marioVelocityY <= 0) {
                if (this.currentState === KoopaState.WALKING || this.currentState === KoopaState.SHELL_SLIDING) {
                    // 💡 修正 1：加上 disabled = true，讓龜殼不會被瑪利歐的肉體擋住停下！
                    contact.disabled = true; 
                    
                    let playerCtrl = otherCollider.node.getComponent("PlayerController");
                    if (playerCtrl) playerCtrl.hitByEnemy();
                } 
                else if (this.currentState === KoopaState.SHELL_IDLE) {
                    contact.disabled = true; 
                    let kickDirection = (otherCollider.node.x < this.node.x) ? 1 : -1;
                    this.changeToShellSliding(kickDirection);
                }
            }
        } else {
            // ==========================================
            // 💥 情況：撞到瑪利歐以外的東西 (敵人或牆壁)
            // ==========================================

            // 💡 修正 2：如果龜殼正在飆車，而且撞到了其他敵人 (假設你的栗寶寶節點叫 "Goomba")
            if (this.currentState === KoopaState.SHELL_SLIDING && otherCollider.node.name === "Goomba") {
                if (UIManager.instance) {
                    UIManager.instance.addScore(100);
                }
                
                // 讓龜殼像戰車一樣穿透過去，不要被怪物的物理框擋住
                contact.disabled = true; 
                
                // 直接把衰小的敵人消滅！(如果有寫 Goomba 的死亡特效也可以在這裡呼叫)
                otherCollider.node.destroy(); 
                
                // 播放擊飛音效，增加爽快感
                if (this.kickSound) cc.audioEngine.playEffect(this.kickSound, false);
                
                return; // 💡 碾死敵人後直接 return，千萬不要執行下面的撞牆反轉邏輯！
            }

            // 原本的邏輯：撞到真正的牆壁、水管，進行反彈
            let normal = contact.getWorldManifold().normal;
            if (Math.abs(normal.x) > 0.5){
                this.currentScaleX *= -1;
                this.node.scaleX = this.currentScaleX;

                if (this.currentState === KoopaState.WALKING) {
                    this.rb.linearVelocity = cc.v2(this.rb.linearVelocity.x > 0 ? -this.walkSpeed : this.walkSpeed, 0);
                } else if (this.currentState === KoopaState.SHELL_SLIDING) {
                    this.rb.linearVelocity = cc.v2(this.rb.linearVelocity.x > 0 ? -this.slideSpeed : this.slideSpeed, 0);
                    if (this.kickSound) cc.audioEngine.playEffect(this.kickSound, false); 
                }
            }
        }
    }

    changeToShellIdle() {
        this.currentState = KoopaState.SHELL_IDLE;
        this.rb.linearVelocity = cc.v2(0, 0); 

        // 💡 關鍵修復：把改變碰撞框的動作包進 scheduleOnce，等碰撞計算完(下一幀)再變形！
        this.scheduleOnce(() => {
            let collider = this.getComponent(cc.PhysicsBoxCollider);
            if (collider) {
                // 1. 改變大小
                collider.size = cc.size(16, 16);

                // 2. 💡 (進階秘訣) 調整 Offset (中心點偏移)
                // 假設你原本的烏龜碰撞框是 32x32，縮小成 16x16 後，底部會「往上縮」8像素
                // 為了不讓龜殼在半空中浮一下才掉落地板，我們要把它的中心點往下壓！
                // 如果你發現變形後龜殼會稍微浮空，可以把下面這行解除註解並微調數字：
                collider.offset = cc.v2(0, -4); 

                // 3. 💡 最重要的一步：通知物理引擎套用新設定！
                collider.apply();
            }
        }, 0);

        // 切換成靜止龜殼動畫
        this.playAnim(this.shellIdleAnimName);

        if (this.stompSound) cc.audioEngine.playEffect(this.stompSound, false);
    }

    // 變身：飆車龜殼
    changeToShellSliding(direction: number) {
        this.currentState = KoopaState.SHELL_SLIDING;
        this.rb.linearVelocity = cc.v2(direction * this.slideSpeed, 0);

        // 💡 同樣的，變形邏輯要包在 scheduleOnce 裡
        this.scheduleOnce(() => {
            let collider = this.getComponent(cc.PhysicsBoxCollider);
            if (collider) {
                collider.size = cc.size(16, 16);
                collider.offset = cc.v2(0, -4); // 視情況調整中心點
                collider.apply(); // 💡 套用變更
            }
        }, 0);

        // 切換成飆車旋轉龜殼動畫！
        this.playAnim(this.shellSlideAnimName);

        if (this.kickSound) cc.audioEngine.playEffect(this.kickSound, false);
    }

    // 💡 封裝一個播放動畫的防呆函式
    private playAnim(animName: string) {
        if (this.anim && animName !== "") {
            this.anim.play(animName);
        }
    }
}