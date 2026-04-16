// class MqttClient{
//     constructor(host,port,clientId){
//         this.client = new Paho.MQTT.Client(host,port,clientId)
//         this.client.onConnectionLost = this.onConnectionLost.bind(this)
//         this.client.onMessageArrived = this.onMessageArrived.bind(this)
//     }

//     connect(options){
//         return this.client.connect(options)
//     }

    
//     disconnect(){
//         this.client.disconnect()
//         // if (!this.client.isConnected()) {
//         //     setTimeout(() => {
//         //         createInstance()
//         //     }, 1000);
//         //     // console.log(`disconnect 연결 끊김 시간 =>${new Date()}`);
//         //     // console.log(`_mqtt.client.clientId =>${_mqtt.client.cliendId}`);

//         // }
//     }

//     subscribe(topic){
//         if(subscribeTopics.includes(topic)){
            
//         }else{
//             subscribeTopics.push(topic)
//         }
//         this.client.subscribe(topic)
//     }

//     unsubscribe(topic){
//         this.client.unsubscribe(topic)
//     }

//     publish(topic,payload){
//         if(_mqtt){
//             if(_mqtt.client){
//                 const isConnected = _mqtt.client.isConnected()
//                 if(!isConnected){
//                     this.client.disconnect()
//                     setTimeout(() => {
//                         createInstance()
//                     }, 1000);
//                     const params = {topic:'getChatList',roomid:roomInfo.roomid}
//                     setTimeout(() => {
//                         this.publish(params.topic,params)
//                         this.publish(topic,payload)
//                     }, 500);
                    
//                 }else{
//                     const message = new Paho.MQTT.Message(JSON.stringify(payload))
//                     message.destinationName = topic  
//                     message.qos = 2          
//                     this.client.send(message)
//                 }
//             }else{
//                 createInstance()
//             }

//         }else{
//             createInstance()
//         }
//     }

//     onConnectionLost(responseObject){
//         if(responseObject.errorCode !== 0){
//             // _mqtt.client.disconnect()
//             setTimeout(() => {
//                 console.log(`onConnectionLost=>`,new Date());
//                 _mqtt.client.disconnect()
//                 createInstance()
//             }, 1000);
//             // console.log(`onConnectionLost 연결 끊김 시간 =>${new Date()}`);
//             // createInstance()
//             // console.log("연결이 끊어졌습니다: " + responseObject.errorMessage);
//         }
//     }

//     async onMessageArrived(message){
//         const topic = message.destinationName
//         let data = message.payloadString
//         data = JSON.parse(data)
        
//         console.info('onMessageArrived topic =>',topic)
//         console.info('onMessageArrived data =>',data)
        
//         if(topic.indexOf(`customerLogin_`) != -1){
//             subscribeService.customerLogin(data)
//         // }else if(topic.indexOf(`stCouns_${customerInfo.customerId}_`) != -1){
//         }else if(topic.indexOf(`stCouns_`) != -1){
//             console.log(`stCouns onmessageArrived`,data);
//             subscribeService.stCouns(data)
//         }else if (topic == `${data.roomid||''}`){
//             subscribeService.message(data)
//         }else if(topic == `expired_${data.roomid||''}`){
//             subscribeService.expired(data)
//         }else if(topic == `block_${customerInfo.customerId||''}`){
//             subscribeService.block(data)
//         }else if(topic == `chatblock_${data.roomid}`){
//             subscribeService.chatblock(data)
//         }else if(topic === `receiveSurvey_${data.roomid}`){
//             subscribeService.receiveSurvey(data)
//         }else if(topic === `image_${data.roomid}`){
//             subscribeService.deleteImage(data)
//         }else if(topic === `read0_${data.roomid}`){
//             subscribeService.chatRead(data)
//         }else{
//             subscribeService[topic](data)
//         }
//     }

// }

// async function  createInstance() {
//     const query = await new URLSearchParams(window.location.search.substring(1))
//     const _host = properties.brokerHost;
//     const _port = properties.brokerPort;


//     const payload = query.get('payload')
//     const customerId = query.get('customerId')
//     const _payload = (payload && payload != '') ?  await btoa(payload) : customerId
//     const _clientId = `${_payload}_${new Date().getTime()}`;
//     const site_id = query.get('site_id')
//     const deviceType = query.get('deviceType')
//     const is_app = query.get('is_app')
//     const roomid = query.get('roomid')

//     _mqtt = new MqttClient(_host, _port, _clientId);

//     const options = {
//         timeout: 10,
//         keepAliveInterval: 30,
//         onSuccess: async function () {
//             clearTimeout(instanceTimer)
//             reconnectCnt = 0;
//             sessionId = _clientId;
//             if(subscribeTopics && subscribeTopics.length > 0 ){
//                 for(const topic of subscribeTopics){
//                     _mqtt.subscribe(topic)
//                 }
//             }else{
                
//                 if(historyMode){
//                     const payload = {
//                         data:{
//                             uid:customerId,
//                             site_id:'',
//                             deviceType:'',
//                             is_app:'',
//                             roomid,
//                             code:'OK'                        
//                         }
//                     }
//                     subscribeService.customerLogin(payload)
//                 }else{
//                     customerInfo.payload = payload
//                     const topic = 'customerLogin'
//                     const subTopic = `${topic}_${_payload}_${new Date().getTime()}`
//                     _mqtt.subscribe(subTopic)
//                     let params = {topic,payload,site_id,deviceType,is_app,subTopic}
//                     params = chatUtil.setCommonParams(params)
//                     _mqtt.publish(topic,params)
                    
//                 }
//                 _mqtt.subscribe('callback')
//             }
//         },
//         onFailure: function (message) {
//             clearTimeout(instanceTimer)
//             console.log(`MQTT CONNECTION FAILURE - ${JSON.stringify(message)}`);
//             console.log(`MQTT CONNECTION sessionId - ${sessionId}`);
//             console.log(`MQTT CONNECTION FAILURE - ${message.errorMessage}`);
//         },
//         reconnect: true,
//         useSSL: true
//     };

//     _mqtt.connect(options);
// }

// // function  createInstance(payload) {
// //     const _host = properties.brokerHost;
// //     const _port = properties.brokerPort
// //     const _clientId = `${customerInfo.payload}_${new Date().getTime()}`
// //     // const _clientId = `kolon_${new Date()}`
// //     _mqtt = new MqttClient(_host,_port,_clientId)
    
// //     const options = {
// //         timeout:10,
// //         keepAliveInterval: 30,
// //         onSuccess : function(){
// //             reconnectCnt = 0
// //             sessionId = _clientId 
// //         },
// //         onFailure: function (message) {
// //             console.log(`MQTT CONNECTION FAILURE - ${JSON.stringify(message)}`);
// //             console.log(`MQTT CONNECTION FAILURE - ${message.errorMessage}`);
// //         },
// //         reconnect:true,
// //         useSSL:true
// //     }
// //     return _mqtt.connect(options)

// // }



// class SubscribeService{
//     async stCouns(payload){
//         console.log(`stCouns Method`,payload);
//         _mqtt.subscribe(`${payload.id+""}`)
//         _mqtt.subscribe(`expired_${payload.id+""}`)
//         _mqtt.subscribe(`chatList`)
//         _mqtt.subscribe(`expired_${payload.id+""}`)
//         _mqtt.subscribe(`chatblock_${payload.id}`)
//         _mqtt.subscribe(`image_${payload.id}`)
//         _mqtt.subscribe(`read0_${payload.id}`)
//         await chatUtil.setLocalInfo('roomInfo',payload)
//         $('.progress').hide()
//     }
//     async message(payload){
//         const data = payload.data[payload.data.length-1]
//         setChatData(data,payload)
//     }

//     async chatList(payload){
//         if(payload.roomid == roomInfo.roomid){
//             const list = payload.data
//             if(list.length > 0){
//                 for(let i = 0; i < list.length ; i++){
//                     let data = list[i]
//                     // 나중에 고민해야함...
//                     // if(i === list.length -1 && roomInfo.state == 'GPT'){   

//                     // }else{
//                     //     await setChatData(data)
//                     // }
//                     await setChatData(data)
//                 }
//             }
//         }else{
//         }
//     }

//     async block(payload){
//         const data = payload.data[payload.data.length -1]
//         await setChatData(data)
//         const topic = `expired`
//         const params = await chatUtil.setCommonParams({roomid:payload.data.roomid})
//         _mqtt.publish(topic,params)
//     }

//     async customerLogin(payload){
//         //세션만료 로직 정의 필요!
//         // if(payload.data.code != 'OK'){
            
//         // }else{
//             const data = {
//                 customerId:payload.data.uid,
//                 site_id:payload.data.site_id,
//                 deviceType:payload.data.deviceType,
//                 is_app:payload.data.is_app
//             }
//             await chatUtil.setLocalInfo('customerInfo',data)
//             let params = {
//                 topic:'checkRoom',
//                 subTopic:'initCheckRoom',
//                 customerId:data.customerId,
//                 userkey:data.customerId
//             }
//             if(payload.data.roomid && payload.data.roomid != ''){
//                 params.roomid = payload.data.roomid
//             }
//             params  = await chatUtil.setCommonParams(params)
//             _mqtt.publish('checkRoom',params)
//             // const _roomInfo = await chatUtil.getCookie('roomInfo')
//             // if(!_roomInfo || _roomInfo === '' || !_roomInfo.id){
//             //     chatUtil.reference()
//             // }else{
//             //     const params  = await chatUtil.setCommonParams({topic:'checkRoom',subTopic:'initCheckRoom',roomid:_roomInfo.roomid})
//             //     _mqtt.publish('checkRoom',params)
//             // }
//         // }
//     }

//     async receiveSurvey(payload){
//         const object = [
//             {prefix:'.',objNm:'pop',value:'hide'},
//             {prefix:'.',objNm:'pop-dim',value:'show'},
//             {prefix:'.',objNm:'satisfaction',value:'show'},
//             {prefix:'.',objNm:'chat-end',value:'hide'}
//         ]
//         await chatUtil.elementControl(object)
//     }

    
//     async expired(payload,gb){
        

//         if((operatorFlag && !surveyFlag)  || (payload.subTopic == 'expiredForce' || payload.subTopic == 'trigger' || payload.subTopic === 'customerExpired'|| payload.subTopic === 'sessionTimeout')){
//             openSurvey(payload.subTopic)
           
//             // return false
//         }else{
//             for(const topic of subscribeTopics){
//                 _mqtt.unsubscribe(topic)
//             }
//             await chatUtil.deleteCookie('roomInfo')
//             await chatUtil.deleteCookie('customerInfo')
            
            
//             const object  = [
//                 {prefix:'#',objNm:'chat-send',value:'disabled'},
//                 {prefix:'#',objNm:'input-chat-text',value:'disabled'},
//                 {prefix:'.',objNm:'chat-end',value:'hide'},
//                 {prefix:'.',objNm:'pop',value:'hide'},
//                 {prefix:'.',objNm:'pop-dim',value:'hide'},
//                 {prefix:'.',objNm:'satisfaction',value:'hide'},
    
//             ]
    
//             chatUtil.elementControl(object)
//             _mqtt.client.disconnect()
//             // window.open('', '_self', '');
//             // window.close();
//             if (navigator.userAgent.toLowerCase().includes('purpletouch')) {
//                 location.href = 'ptapp://navigation/pop?params=' + encodeURIComponent(JSON.stringify({ animation: 'TOP_TO_BOTTOM' }));
//             } else {
//                 window.open('', '_self', '');
//                 window.close();
//             }
            
//         }
        
//     }
//     async deleteImage(payload){
//         const id = `image_${payload.id}`
//         $(`#${id}`).attr('src',payload.data)
//     }

//     async chatblock(paylod){
//         console.log(`chatblocStart!!!payload`,paylod);
//         const id  = `chat_${paylod.data.id}`
//         const obj = document.getElementById(id)
//         obj.textContent = paylod.data.dataBlock
//     }
//     async error(payload){
//         console.error(`[ERROR] =>${JSON.stringify(payload)} `)
//     }
//     async callback(payload){
//         let customerId = payload.customerId
        
//         if(customerId === customerInfo.customerId){

//             let type = payload.topic 
//             // type = (payload.subTopic && payload.subTopic !== '') ? payload.subTopic : type
//             if(payload.subTopic && payload.subTopic !== ''){
//                 type = payload.subTopic.split('_')[0]
//             }
//             switch (type) {
//                 case "initCheckRoom":
//                     if(payload.state === 'CHAT' || payload.state === 'GPT'){
//                         $('.progress').hide()
//                         operatorFlag = (payload.state == 'CHAT') ? true :false
//                         const value = (operatorFlag) ? 'enabled' : 'disabled'
//                         const object = {prefix:'#',objNm:'file',value}
//                         await chatUtil.elementControl([object])
//                         const roomInfo = {...payload.data,...{roomid:payload.data.id,state:payload.state}}
//                         await chatUtil.setLocalInfo('roomInfo',roomInfo)
//                         _mqtt.subscribe(payload.data.id)
//                         _mqtt.subscribe(`chatList`)
//                         _mqtt.subscribe(`expired_${payload.data.id+""}`)
//                         _mqtt.subscribe(`chatblock_${payload.data.id}`)
//                         _mqtt.subscribe(`image_${payload.data.id}`)
//                         _mqtt.subscribe(`read0_${payload.data.id}`)
//                         const params = await chatUtil.setCommonParams({topic:'getChatList',roomid:payload.data.id})
//                         _mqtt.publish('getChatList',params)
//                         if(payload.state === 'GPT'){
//                             const chatbotParams = {topic:'sendChatbot',roomid:payload.data.id,mainYn:'Y'}
//                             const params = await chatUtil.setCommonParams(chatbotParams)
//                             _mqtt.publish('sendChatbot',params)
//                         }
//                     }else{                        
//                         // const params = await chatUtil.setCommonParams({topic:'reference',sessionId:`session_${new Date().getTime()}`})
//                         const params = await chatUtil.setCommonParams({topic:'reference',sessionId:_mqtt.client.clientId})
//                         chatUtil.reference(params)
//                     }
//                     break;                
//                 case `delivery`:

//                     openDeliveryTracking(payload)
//                     break;
//                 case "operatorCall":
//                     if(payload.code == 'OK'){
//                         operatorFlag = true
//                         const params  = await chatUtil.setCommonParams({topic:'checkRoom',subTopic:'checkRoom',roomid:roomInfo.roomid})
//                         _mqtt.publish('checkRoom',params)
//                     }else if(payload.code == 'OFFTIME'){
//                         operatorFlag = false
//                         const object = [
//                             {prefix:'.',objNm:'chat-end',value:'hide'},
//                             {prefix:'#',objNm:'input-chat-text',value:'disabled'}
//                         ]
//                         await chatUtil.elementControl(object)
//                         const chat = {
//                             data:'상담이 종료 되었습니다.(챗봇 종료)'
//                         }
//                         makeDom.systemChat(chat)

//                         // const chatbotParams = {topic:'sendChatbot',roomid:roomInfo.id,mainYn:'Y'}
//                         // const params = await chatUtil.setCommonParams(chatbotParams)
//                         // _mqtt.publish('sendChatbot',params)
//                     }else if(payload.code === 'SYSTEM-ERROR'){
                        
//                     }
//                     break;
//                 case "checkRoom":
//                     await chatUtil.setLocalInfo('roomInfo',payload.data)
//                     break;
//                 case "fallbackblock":
//                     let chatbotParams = {topic:'sendChatbot',roomid:roomInfo.id,id:pId}
//                     chatbotParams = await chatUtil.setCommonParams(chatbotParams)
//                     _mqtt.publish(chatbotParams.topic,chatbotParams)
//                     break;
//                 case "error":
//                     console.error(`error =>${JSON.stringify(payload)}`);
//                     break;
//                 default:
//                     break;
//             }
//         }
        
//     }

//     async chatRead(data){
//         const list = data.ids||[]
//         for(const data of list){
//             const id = `readChk_${data}`
//             const obj = $(`#${id}`)
//             obj.removeClass('notRead').addClass('read')
//             obj[0].textContent= '읽음'
//         }
//     }
// }


// const subscribeService  = new SubscribeService();