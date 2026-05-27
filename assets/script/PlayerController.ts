import UIManager from "./UIManager";
const { ccclass, property } = cc._decorator;

@ccclass
export default class PlayerController extends cc.Component {

    @property(cc.Float)
    maxSpeed: number = 80;      // 最高跑速

    @property(cc.Float)
    accel: number = 300;         // 起跑的加速度

    @property(cc.Float)
    skidFriction: number = 800;  // 沒按按鍵、或是反方向煞車時的摩擦力

    @property(cc.Float)
    initialJumpForce: number = 150; // 起跳瞬間的微小初始速度 (不暴衝)

    @property(cc.Float)
    jumpHoldForce: number = 1300;   // 按住跳躍鍵時，每秒持續往上追加的推力

    @property(cc.Float)
    maxJumpTime: number = 0.22;

    @property(cc.SpriteFrame)
    dieSprite: cc.SpriteFrame = null; // 💡 新增：瑪利歐死亡（雙手一攤）的圖片

    @property(cc.AudioClip)
    growUpSound: cc.AudioClip = null;  // 吃蘑菇變大的音效 (powerup)

    @property(cc.AudioClip)
    shrinkSound: cc.AudioClip = null;  // 變小/受傷的音效 (pipe/shrink)

    @property(cc.AudioClip)
    dieSound: cc.AudioClip = null;     // 犧牲時的音效 (mariodie)

    @property(cc.AudioClip)
    jumpSound: cc.AudioClip = null;

    // 鍵盤狀態記錄
    private leftDown: boolean = false;
    private rightDown: boolean = false;
    private jumpKeyHeld: boolean = false;
    
    // 是否在地面上（防止無限跳躍）
    private isGrounded: boolean = false;
    private isJumping: boolean = false;   // 💡 新增：記錄目前是否正處於「跳躍蓄力推動階段」
    private jumpTimer: number = 0;        // 💡 新增：計時已經蓄力推了多久

    // 剛體組件引用
    private rb: cc.RigidBody = null;
    
    private anim: cc.Animation = null;
    private currentAnim: string = ""; // 記錄目前正在播哪一個動畫，避免重複播放

    public isBig: boolean = false;

    public isTransforming: boolean = false;

    public isInvincible: boolean = false;

    @property(cc.SpriteFrame)
    transformSmallSprite: cc.SpriteFrame = null;

    @property(cc.SpriteFrame)
    transformMidSprite: cc.SpriteFrame = null;

    @property(cc.SpriteFrame)
    transformBigSprite: cc.SpriteFrame = null;

    @property(cc.SpriteFrame)
    dieSprite: cc.SpriteFrame = null;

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
                this.jumpKeyHeld = true;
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
            case cc.macro.KEY.w:
            case cc.macro.KEY.space:
                this.jumpKeyHeld = false;
                this.isJumping = false;
                break;
        }
    }

    jump() {

        if (this.jumpSound) {
            cc.audioEngine.playEffect(this.jumpSound, false);
        }
        this.isGrounded = false;
        this.isJumping = true;  // 進入蓄力狀態
        this.jumpTimer = 0;
        // 給予剛體一個向上的線速度（Linear Velocity）
        let velocity = this.rb.linearVelocity;
        velocity.y = this.initialJumpForce;
        this.rb.linearVelocity = velocity;
    }

    public growUp() {
        if (this.isBig || this.isTransforming) return;
        this.initialJumpForce = 200;
        
        console.log("吃到蘑菇！開始變身！");
        this.isTransforming = true;

        if (this.growUpSound) {
            cc.audioEngine.playEffect(this.growUpSound, false);
        }

        cc.director.getPhysicsManager().enabled = false;
        this.rb.linearVelocity = cc.v2(0, 0); // 確保完全停在原地
        if (this.anim) this.anim.stop();

        let sprite = this.getComponent(cc.Sprite);
        let baseY = this.node.y; // 💡 記錄原本小瑪利歐的高度

        // 💡 動態調整 Y 座標，大瑪利歐往上提 8 像素，小瑪利歐降回原位，完美解決穿模視覺！
        cc.tween(this.node)
            .call(() => { sprite.spriteFrame = this.transformMidSprite; this.node.y = baseY + 8; })
            .delay(0.18)
            .call(() => { sprite.spriteFrame = this.transformSmallSprite; this.node.y = baseY; })
            .delay(0.18)
            .call(() => { sprite.spriteFrame = this.transformMidSprite; this.node.y = baseY + 8; })
            .delay(0.18)
            .call(() => { sprite.spriteFrame = this.transformBigSprite; this.node.y = baseY + 8; })
            .delay(0.18)
            .call(() => { sprite.spriteFrame = this.transformMidSprite; this.node.y = baseY + 8; })
            .delay(0.18)
            .call(() => {
                sprite.spriteFrame = this.transformBigSprite;
                this.node.y = baseY + 8; // 最終變大，保持提高 8 像素
                this.isBig = true;

                // 💡 物理框改為 16x32，Offset 歸零，讓物理底部跟視覺底部完美對齊！
                let collider = this.getComponent(cc.PhysicsBoxCollider);
                if (collider) {
                    collider.size = cc.size(16, 27);
                    collider.offset = cc.v2(0, 0); 
                    collider.apply();
                }

                // 💡 強制同步剛體座標，防止恢復物理時被地板彈飛
                this.rb.syncPosition(true);
                
                cc.director.getPhysicsManager().enabled = true;
                this.isTransforming = false;
            })
            .start();
    }

    public hitByEnemy() {
        if (this.isTransforming || this.isInvincible) return; // 變身或死亡演出期間無敵

        if (this.isBig) {
            // ==========================================
            // 情況 A：大瑪利歐受傷 ➡️ 凍結時間 ➡️ 閃爍變小 ➡️ 解凍
            // ==========================================
            console.log("哎呀！退化回小瑪利歐了！");
            this.isTransforming = true;

            // 1. 播放受傷退化音效
            if (this.shrinkSound) {
                cc.audioEngine.playEffect(this.shrinkSound, false);
            }

            // 2. 💡 凍結物理世界，讓旁邊傷害你的怪物也定格
            cc.director.getPhysicsManager().enabled = false;
            if (this.anim) this.anim.stop();

            let sprite = this.getComponent(cc.Sprite);

            cc.tween(this.node)
                // 透過圖片快速切換與透明度交替，營造受傷閃爍感
                .call(() => { sprite.spriteFrame = this.transformMidSprite; })
                .to(0.06, { opacity: 0 }).to(0.06, { opacity: 255 })
                .call(() => { sprite.spriteFrame = this.transformSmallSprite; })
                .to(0.06, { opacity: 0 }).to(0.06, { opacity: 255 })
                .call(() => { sprite.spriteFrame = this.transformMidSprite; })
                .to(0.06, { opacity: 0 }).to(0.06, { opacity: 255 })
                .call(() => { 
                    sprite.spriteFrame = this.transformSmallSprite;
                    this.isBig = false;

                    // 將碰撞箱縮回小瑪利歐大小
                    let collider = this.getComponent(cc.PhysicsBoxCollider);
                    if (collider) {
                        collider.size = cc.size(16, 16);
                        collider.offset = cc.v2(0, 0);
                        collider.apply();
                    }

                    // 3. 💡 解凍：世界恢復運作
                    cc.director.getPhysicsManager().enabled = true;
                    this.isTransforming = false;
                    this.isInvincible = true;

                    this.initialJumpForce = 150; // 起跳瞬間的微小初始速度 (不暴衝)

                    this.jumpHoldForce = 1300;   // 按住跳躍鍵時，每秒持續往上追加的推力

                    cc.tween(this.node)
                        // repeat 7 次，每次閃爍透明度 0 到 255
                        .repeat(7, 
                            cc.tween()
                                .to(0.1, { opacity: 0 })
                                .to(0.1, { opacity: 255 })
                        )
                        .call(() => {
                            this.isInvincible = false; // 閃爍結束，解除無敵狀態！
                            this.node.opacity = 255;   // 確保變回完全不透明
                        })
                        .start();
                })
                .start();
            
        } else {
            // ==========================================
            // 情況 B：小瑪利歐死亡 ➡️ 凍結時間與控制 ➡️ 經典死亡彈跳演出
            // ==========================================
            console.log("瑪利歐英勇犧牲！啟動經典死亡演出！");
            this.isTransforming = true; // 鎖定操作狀態
            if (UIManager.instance) {
                UIManager.instance.loseLife();
            }
            // 1. 播放悲壯的死亡音效
            if (this.dieSound) {
                cc.audioEngine.playEffect(this.dieSound, false);
            }

            cc.audioEngine.stopMusic();
            // 2. 停止背景音樂與物理引擎 (避免死掉的過程中怪物還在走，或是自己被重力干擾)
            cc.director.getPhysicsManager().enabled = false;
            if (this.anim) this.anim.stop();

            // 3. 切換為死亡圖片 (雙手一攤)
            let sprite = this.getComponent(cc.Sprite);
            if (sprite && this.dieSprite) {
                sprite.spriteFrame = this.dieSprite;
            }

            // 4. 重設剛體速度為 0，改由 Tween 完全掌控死亡軌跡
            this.rb.linearVelocity = cc.v2(0, 0);

            // 5. 經典死亡彈跳演出：原地先定格一下 ➡️ 往上衝 ➡️ 無情墜落
            cc.tween(this.node)
                .delay(0.5)                                   // 慘死原地定格 0.5 秒 (讓人反應一下)
                .by(0.3, { y: 80 }, { easing: 'cubicOut' })   // 拋物線衝向空中 80 像素
                .by(0.6, { y: -400 }, { easing: 'cubicIn' })  // 加速墜落到螢幕最下方，掉出畫面
                .call(() => {
                    // 6. 重新開啟物理引擎（為下一局做準備），並載入主選單
                if (UIManager.currentLives > 0) {
                    console.log("還有命！重新挑戰本關卡！");
                    cc.director.loadScene(cc.director.getScene().name);
                } else {
                    console.log("GAME OVER！回到主選單！");
                    cc.director.loadScene("Menu"); // 沒命了，踢回首頁！
                }
                })
                .start();
        }
    }

    playAnimation(animName: string) {
        // 如果現在已經在播這個動畫了，就不要重新開始，不然會卡幀
        if (this.currentAnim === animName) return;
        
        this.currentAnim = animName;
        this.anim.play(animName); // 播放對應名稱的 Clip
    }

    update(dt: number) {
        if (this.isTransforming) return;
        let velocity = this.rb.linearVelocity;

        // 💡 升級：加入加速度與轉向煞車
        if (this.leftDown) {
            if (velocity.x > 0) {
                // 目前往右滑，但按下左鍵 -> 強烈煞車轉向
                velocity.x -= this.skidFriction * dt;
            } else {
                // 正常往左加速
                velocity.x -= this.accel * dt;
            }
        } else if (this.rightDown) {
            if (velocity.x < 0) {
                // 目前往左滑，但按下右鍵 -> 強烈煞車轉向
                velocity.x += this.skidFriction * dt;
            } else {
                // 正常往右加速
                velocity.x += this.accel * dt;
            }
        } else {
            // 沒按方向鍵 -> 自然摩擦力煞車滑行
            if (velocity.x > 0) {
                velocity.x -= this.skidFriction * dt;
                if (velocity.x < 0) velocity.x = 0; // 煞停
            } else if (velocity.x < 0) {
                velocity.x += this.skidFriction * dt;
                if (velocity.x > 0) velocity.x = 0; // 煞停
            }
        }

        if (this.isJumping && this.jumpKeyHeld) {
            this.jumpTimer += dt; // 累加按住的時間
            
            if (this.jumpTimer < this.maxJumpTime) {
                // 在蓄力時間內，每影格都平滑地往上增加速度
                velocity.y += this.jumpHoldForce * dt;
            } else {
                // 超過最大蓄力時間，自動停止給予推力
                this.isJumping = false;
            }
        }

        // 限制不要超過最高速度
        velocity.x = cc.misc.clampf(velocity.x, -this.maxSpeed, this.maxSpeed);

        // ... 動畫邏輯 (微調一點點判斷) ...
        let prefix = this.isBig ? "big_mario_" : "small_mario_";

        if (!this.isGrounded) {
            this.playAnimation(prefix + "jump"); 
        } else if (Math.abs(velocity.x) > 5) { 
            // 💡 速度大於 5 才算在走，避免煞車快停時還在播走路動畫
            this.playAnimation(prefix + "walk"); 
        } else {
            this.playAnimation(prefix + "idle"); 
        }

        // 將計算後的速度指定回剛體
        this.rb.linearVelocity = velocity;

        if (this.node.y < -50) {
            this.dieInstantly();
        }
    }

    // 2D 物理引擎碰撞回呼
    onBeginContact(contact: cc.PhysicsContact, selfCollider: cc.PhysicsCollider, otherCollider: cc.PhysicsCollider) {

        console.log("馬力歐撞到了: " + otherCollider.node.name);
        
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

    // 💡 新增：在物理引擎「即將」發生碰撞時進行干預
    onPreSolve(contact: cc.PhysicsContact, selfCollider: cc.PhysicsCollider, otherCollider: cc.PhysicsCollider) {
        
        // 💡 只有撞到我們名為 "OneWay" 的東西，才允許單向穿越！
        // 撞到 "Ground" 的時候，這段完全不執行，所以地板會是絕對實心！
        if (otherCollider.node.name === "OneWay") {
            
            let marioBox = selfCollider.getComponent(cc.PhysicsBoxCollider);
            let platformBox = otherCollider.getComponent(cc.PhysicsBoxCollider);

            if (this.rb.linearVelocity.y > 0) {
                contact.disabled = true; 
            }

            if (marioBox && platformBox) {
                let marioCenter = selfCollider.node.convertToWorldSpaceAR(marioBox.offset);
                let marioBottom = marioCenter.y - (marioBox.size.height / 2);

                let platformCenter = otherCollider.node.convertToWorldSpaceAR(platformBox.offset);
                let platformTop = platformCenter.y + (platformBox.size.height / 2);

                if (marioBottom < (platformTop - 2)) {
                    contact.disabled = true; 
                }
            }
        }
    }

    public dieInstantly() {
        if (this.isTransforming) return;
        
        console.log("掉出世界外！強制犧牲！");
        this.isTransforming = true; 

        if (UIManager.instance) {
            UIManager.instance.loseLife();
        }
        
        // 播放死亡音效
        if (this.dieSound) {
            cc.audioEngine.playEffect(this.dieSound, false);
        }

        cc.director.getPhysicsManager().enabled = false;
        if (this.anim) this.anim.stop();

        cc.audioEngine.stopMusic();

        let sprite = this.getComponent(cc.Sprite);
        if (sprite && this.dieSprite) {
            sprite.spriteFrame = this.dieSprite;
        }

        this.rb.linearVelocity = cc.v2(0, 0);

        // 彈跳演出 (往上彈高一點 150，這樣掉到坑底也能看到他噴出來)
        cc.tween(this.node)
            .delay(0.5)
            .by(0.3, { y:  250}, { easing: 'cubicOut' }) 
            .by(0.6, { y: -500 }, { easing: 'cubicIn' }) 
            .call(() => {
                if (UIManager.currentLives > 0) {
                    console.log("還有命！重新挑戰本關卡！");
                    cc.director.loadScene(cc.director.getScene().name);
                } else {
                    console.log("GAME OVER！回到主選單！");
                    cc.director.loadScene("Menu"); // 沒命了，踢回首頁！
                }
            })
            .start();
    }
}