const { ccclass, property } = cc._decorator;

@ccclass
export default class MenuController extends cc.Component {

    // 建立一個通用的載入關卡函式
    // event 代表按鈕點擊事件本身
    // customEventData 則是我們待會要在編輯器裡填寫的字串（例如 "World1" 或 "World2"）
    public loadLevel(event: cc.Event, customEventData: string) {
        
        // 檢查是否有正確傳入關卡名稱
        if (customEventData) {
            // cc.director.loadScene 會讀取我們傳進來的字串來切換場景
            cc.director.loadScene(customEventData);
        } else {
            console.error("請在編輯器的 CustomEventData 中輸入場景名稱！");
        }
    }

}