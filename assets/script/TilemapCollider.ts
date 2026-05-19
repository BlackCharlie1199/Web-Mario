const { ccclass, property } = cc._decorator;

@ccclass
export default class TilemapCollider extends cc.Component {

    onLoad() {
        let tiledMap = this.getComponent(cc.TiledMap);
        
        // 💡 建立一個清單，告訴程式我們要讀取哪兩個層，並幫生出來的節點命名
        let layersToLoad = [
            { layerName: "Ground", nodeName: "Ground" },
            { layerName: "OneWay", nodeName: "OneWay" }
        ];

        // 用迴圈把 Ground 和 OneWay 兩層都讀出來
        for (let i = 0; i < layersToLoad.length; i++) {
            let layerInfo = layersToLoad[i];
            let objectGroup = tiledMap.getObjectGroup(layerInfo.layerName);

            if (!objectGroup) {
                console.warn(`找不到名為 '${layerInfo.layerName}' 的物件層！`);
                continue; // 找不到就跳過，繼續找下一層
            }

            let objects = objectGroup.getObjects();
            
            for (let j = 0; j < objects.length; j++) {
                let obj = objects[j];
                let colliderNode = new cc.Node();
                
                // 💡 最關鍵的一行：把生出來的節點命名為 Ground 或 OneWay！
                colliderNode.name = layerInfo.nodeName; 
                this.node.addChild(colliderNode); 

                colliderNode.x = obj.x;
                colliderNode.y = obj.y;

                let rb = colliderNode.addComponent(cc.RigidBody);
                rb.type = cc.RigidBodyType.Static;

                let collider = colliderNode.addComponent(cc.PhysicsBoxCollider);
                collider.size = cc.size(obj.width, obj.height);
                collider.offset = cc.v2(obj.width / 2, -obj.height / 2);
                collider.apply();
            }
        }
    }
}