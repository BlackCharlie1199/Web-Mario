const { ccclass, property } = cc._decorator;

@ccclass
export default class UIManager extends cc.Component {

    public static instance: UIManager = null;

    // 💡 1. 把生命跟分數改成 static (靜態變數)，這樣切場景就不會被洗掉了！
    public static currentLives: number = 3;
    public static totalScore: number = 0;

    @property(cc.Label) scoreLabel: cc.Label = null;
    @property(cc.Label) timeLabel: cc.Label = null;
    @property(cc.Label) lifeLabel: cc.Label = null;

    private time: number = 300;
    private timerActive: boolean = false;

    onLoad() {
        UIManager.instance = this;

        // 💡 2. 防呆機制：如果上一局已經死透 (生命 <= 0)，重新開始時要幫他補滿血和歸零分數！
        if (UIManager.currentLives <= 0) {
            UIManager.currentLives = 3;
            UIManager.totalScore = 0;
        }

        this.updateUI();
    }

    start() {
        this.scheduleOnce(() => { this.timerActive = true; }, 1.0);
    }

    update(dt: number) {
        if (this.timerActive && this.time > 0) {
            this.time -= dt;
            if (this.time <= 0) {
                this.time = 0;
                this.timerActive = false;
                console.log("TIME UP!"); 
            }

            if (this.timeLabel) {
                let timeStr = Math.ceil(this.time).toString().padStart(3, '0');
                this.timeLabel.string = timeStr.replace(/0/g, 'O');
            }
        }
    }

    public addScore(points: number) {
        // 💡 3. 更新靜態分數
        UIManager.totalScore += points;
        this.updateUI();
    }

    public loseLife() {
        // 💡 4. 更新靜態生命
        UIManager.currentLives -= 1;
        this.updateUI();

        if (UIManager.currentLives <= 0) {
            console.log("GAME OVER! 真正死透了！");
        }
    }

    private updateUI() {
        if (this.scoreLabel) {
            let scoreStr = UIManager.totalScore.toString().padStart(6, '0');
            this.scoreLabel.string = scoreStr.replace(/0/g, 'O');
        }
        if (this.lifeLabel) {
            this.lifeLabel.string = UIManager.currentLives.toString();
        }
    }
}