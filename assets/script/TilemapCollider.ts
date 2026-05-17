const { ccclass, property } = cc._decorator;

@ccclass
export default class TilemapCollider extends cc.Component {

    onLoad() {
        // 取得這個節點上的 TiledMap 組件
        let tiledMap = this.getComponent(cc.TiledMap);
        
        // 讀取我們在 Tiled 軟體中建立名為 "colliders" 的物件層
        let objectGroup = tiledMap.getObjectGroup("colliders");

        if (!objectGroup) {
            console.warn("找不到名為 'colliders' 的物件層，請檢查 Tiled 設定！");
            return;
        }

        // 取得該層裡面所有的矩形物件
        let objects = objectGroup.getObjects();
        
        // 迴圈遍歷每一個矩形，幫它們加上實體碰撞框
        for (let i = 0; i < objects.length; i++) {
            let obj = objects[i];

            // 建立一個新的空白節點來放置碰撞剛體
            let colliderNode = new cc.Node();
            colliderNode.name = "collider_" + i;
            this.node.addChild(colliderNode); // 將它設為地圖的子節點

            // 設定節點的位置 (根據 Tiled 讀取到的座標)
            colliderNode.x = obj.x;
            colliderNode.y = obj.y;

            // 1. 加上靜態剛體 (Static，不受重力影響)
            let rb = colliderNode.addComponent(cc.RigidBody);
            rb.type = cc.RigidBodyType.Static;

            // 2. 加上方形碰撞框
            let collider = colliderNode.addComponent(cc.PhysicsBoxCollider);
            
            // 調整碰撞框的大小與中心點偏移 (因為 Tiled 的原點計算與 Cocos 略有不同)
            collider.size = cc.size(obj.width, obj.height);
            collider.offset = cc.v2(obj.width / 2, -obj.height / 2);
            
            // 套用變更
            collider.apply();
        }
    }
}