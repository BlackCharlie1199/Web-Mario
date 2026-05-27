import UIManager from "./UIManager";
const { ccclass, property } = cc._decorator;

@ccclass
export default class Flag extends cc.Component {

    // 💡 可以在編輯器指定要前往的場景名稱 (預設為 Menu)
    @property(cc.String)
    nextSceneName: string = "Menu"; 

    @property(cc.AudioClip)
    winSound: cc.AudioClip = null;

    // 防止重複觸發的開關
    private isTriggered: boolean = false; 

    onBeginContact(contact: cc.PhysicsContact, selfCollider: cc.PhysicsCollider, otherCollider: cc.PhysicsCollider) {
        
        // 確保只會觸發一次
        if (this.isTriggered) return;
        console.log("🚩 旗桿腳本成功觸發！準備過關！");

        // 檢查是不是瑪利歐碰到旗桿
        if (otherCollider.node.name === "Player") {
            this.isTriggered = true;
            
            // 💡 1. 讓瑪利歐可以直接穿過旗桿 (或者你可以把它當成牆壁)
            contact.disabled = true; 

            // 💡 2. 播放過關音樂！
            // 注意這裡用 playMusic 而不是 playEffect，這樣可以直接蓋掉原本的背景音樂！
            if (this.winSound) {
                cc.audioEngine.playMusic(this.winSound, false); 
            }

            // 💡 3. TODO: (選用) 如果你有寫瑪利歐的「往下滑」動畫，可以在這裡呼叫
            // let playerCtrl = otherCollider.node.getComponent("PlayerController");
            // if (playerCtrl) playerCtrl.playWinAnimation();

            // 💡 4. 延遲幾秒鐘，讓玩家聽完音樂並享受勝利的喜悅，再切換場景
            this.scheduleOnce(() => {
                this.loadNextScene();
            }, 4); // 假設音樂長度是 5.5 秒，你可以自己微調
        }
    }

    private loadNextScene() {
        console.log(`準備切換到場景: ${this.nextSceneName}`);
        UIManager.currentLives = 3;
        UIManager.totalScore = 0;
        cc.director.loadScene(this.nextSceneName);
    }
}