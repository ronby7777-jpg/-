'use strict';
window.DATA={regions:[
 ['基隆','港區貨櫃機器人',30,3,'#315c68','#36545c','滷肉飯'],['台北','101 巨像',60,1,'#3e6077','#485567','鳳梨酥'],['新竹','大貢丸',50,3,'#6192a0','#476873','米粉'],['苗栗','DT561 蒸汽機車',60,3,'#59816c','#526756','鴨肉飯'],['台中','黑衣人老大',70,3,'#756d80','#514b60','雞排'],['嘉義','阿里山日出',0,3,'#b27f71','#45675d','火雞肉飯'],['台南','',0,1,'#c69a76','#9c836b','棉花糖'],['高雄','愛河旅人',37,3,'#b6a577','#6a8b82','烤魷魚'],['花蓮','黑色海龍',50,1,'#628f9b','#4b717b','包子'],['金門','雙刀風獅爺',53,3,'#a29579','#787c6a','炒泡麵']],
 weapons:['雨傘','手槍','貢丸發射器','球棒','砲彈鋼刀','衝鋒槍','裝滿錢的公事包','彈弓'],
 buffs:['很甜的珍珠奶茶','半導體','石虎守護鈴鐺','冷泡茶','噴水雞肉飯','防彈衣','好心情','快錯過火車啦','我是台中人','東泉辣椒醬','昨晚有睡個好覺','罷免','高粱酒','是時候展現真正的技術了'],
 buffDesc:['最大與目前血量增加一心','每 30 秒獲得一層護盾','不會誤傷石虎','有敵人時靜止 2 秒回半心','每 5 秒向四方噴水','20% 機率免除傷害','負面累積門檻增加 1 秒','閃現冷卻減少 2 秒','近戰範圍增加 50%','移動速度增加 50%','每波開始回半心','高雄 Boss 起始血量減半','敵人 HP 減 1；速度減 20%','技能冷卻減少 3 秒'],
 skills:['二次閃現','一次性苗栗國護照','超亮閃光燈','打不死的小強','焚風','諧音梗','排隊','衝鋒槍掃射','中部粽子','吃不完的滷肉飯','第二隻手'],skillCD:[5,0,30,0,20,0,20,13,19,65,0],keys:{up:'KeyW',down:'KeyS',left:'KeyA',right:'KeyD',attack:'Space',skill:'ShiftLeft',dash:'KeyE'},bounds:{l:40,r:1240,t:180,b:625}};

DATA.weaponDesc=['向前揮擊；消除前方敵彈，無法攔車','每次按下發射一彈，沒有射擊冷卻','命中或飛行 260 距離後爆炸，範圍 80','向前揮擊，把敵彈打回去','短距離揮砍，10% 機率發射爆炸砲彈','每次連射三發，穿透敵人且每發各命中一次','以自身為中心攻擊周圍敵人','射出可在邊界反彈一次的彈丸'];
DATA.skillDesc=['額外一次閃現，與 E 各自計算冷卻','僅苗栗可用；遣散現有警察後消耗','讓普通敵人與可暈眩 Boss 暈眩 2 秒','致命傷時回復一心並消耗，不需按鍵','清除場上敵方彈幕','被動：移動速度增加 20%','讓敵人往隊列移動 2 秒','向八個方向各發射三顆子彈','向敵人投下四顆消波塊，每顆造成 2 傷害','立即回復一心','被動：攻擊朝向滑鼠指向的位置，可任意角度瞄準'];
DATA.actionNames={up:'向上',down:'向下',left:'向左',right:'向右',attack:'攻擊／確定',skill:'技能',dash:'閃現'};
DATA.voices={police:{text:'等一下！你沒有提供苗栗國護照！',src:null},turkey:{text:'基隆的雞聽好了，火雞才是真正的主角！',src:null},cry:{text:'你在哭嗎',src:'https://memes.tw/sound/download?name=503e5a218ab835b5472d728424b6fa4b.mp3'}};
DATA.combat={moveSpeed:205,weaponCooldowns:[.32,0,.65,.48,.32,.55,.6,.38],meleeReach:{0:86,3:86,4:52,6:110},attackAnimation:.16,tsunamiMinimumWarning:3,tsunamiRefugeX:220,tsunamiReactionTime:.8};

// First release tuning: enemy counts per wave, resource timing and encounters.
DATA.rules={waveCounts:[5,8,11],spawnInterval:1.2,firstSpawn:.5,initialHP:6,maxHP:14,damage:2,invulnerability:2,dashDistance:170,dashCooldown:3.5,dashImmunity:.3,shieldInterval:30,teaInterval:2,foodInterval:35,foodLifetime:15,chiliDuration:3,survivalSeconds:120};
DATA.north={dashRange:310,dashCone:.78,platformRadius:60,puddleLifetime:18,puddleInterval:4,trafficCycle:10,trafficOpen:5,trafficInterval:1.35,windPeriod:6,kiteSpeed:420,kiteRadius:26,chargeWarning:1.1,chargeInterval:12,chargeSpeed:230};
DATA.routes={routeLengths:{1:7800,5:1400,6:2400},startX:80,cameraX:640,finishX:1170};

DATA.enemyWeights={4:[0,0,0,1,2,3,4]};
