class MqttService {
    /**
     * 사용자 로그인 함수
     */
    async requestLogin() {
        // const query =  new URLSearchParams(window.location.search.substring(1))
        // const phone = query.get('phone')
        // customerInfo.phone = phone||''
        // const data = {phone}
        // const options = {
        //     url:`${properties.botController}/api/v1/bot/chat/getCustomerInfo`,
        //     data,
        //     method:'POST'
        // }
        // const response = await chatUtil.axios(options)
        // console.info(`response=>${JSON.stringify(response)}`)
        // if(response.code === 'OK'){
        //     customerInfo.customerId = response.data.data.customerId
        //     customerInfo.customerName = response.data.data.customerName
        // }else{
        let _customerDatas = await sessionStore.get('customerInfo')
        if(_customerDatas){
            for(const [key,value] of Object.entries(_customerDatas)){
                customerInfo[key] = value
            }
        }else{
            //회원 로직은 일단 나중에 생각 합시다.
            // customerInfo = await chatUtil.getCookie('customerInfo')||{}
            customerInfo = await sessionStore.get('customerInfo')||{}
        }
        // if(!customerInfo.customerId){
        //     customerInfo.customerId = self.crypto.randomUUID().substring(0,16)            
        // }
        // }
        await chatUtil.setLocalInfo('customerInfo',customerInfo)
        const topic = 'customerLogin'
        const subTopic = `${topic}_${customerInfo.customerId}`                
        this.sendMessage({action:'subscribe',topic:subTopic})
        this.sendMessage({action:'subscribe',topic:'callback'})
        let params = {topic,customerId:customerInfo.customerId,subTopic}
        params = chatUtil.setCommonParams(params)
        this.sendMessage({action:'publish',topic,data:params})
    
        
        // if(response.code){




        
            // let customerInfo = await chatUtil.getCookie('customerInfo')
            // let customerId = (customerInfo && customerInfo.customerId) ? customerInfo.customerId : self.crypto.randomUUID().substring(0,16)
            // let data = {}
            // data = {customerId}
            // await chatUtil.setLocalInfo('customerInfo',data)
            // const topic = 'customerLogin'
            // const subTopic = `${topic}_${data.customerId}`                
            // this.sendMessage({action:'subscribe',topic:subTopic})
            // this.sendMessage({action:'subscribe',topic:'callback'})
            // let params = {topic,customerId:data.customerId,subTopic}
            // params = chatUtil.setCommonParams(params)
            // this.sendMessage({action:'publish',topic,data:params})









            // }
            // let _data = {
            //     customerId:response.data.data.uid,
            //     startDate:'',
            //     endDate:'',
            //     siteUid :''
            // }
            // const options = {
            //     method:'POST',
            //     url : `${properties.botController}/api/v1/bot/chat/basicInfo`,
            //     data:_data
            // }
            // const basicInfoRes = await chatUtil.axios(options)
        // }else{
            
        // }


        // let customerInfo = await chatUtil.getCookie('customerInfo')||{}
        // let params = {}
        // let customerId = ''
        // const subTopic = 'initCheckRoom'
        // if(customerInfo && customerInfo.customerId && customerInfo.customerId !== ''){
        //     customerId = customerInfo.customerId
        // }else{
        //     customerId = self.crypto.randomUUID().substring(0,16)
        // }
        // customerInfo.customerId = customerId
        // await chatUtil.setLocalInfo('customerInfo',customerInfo)
        // params.customerId = customerId
        // params.userkey = customerId

        // const roomInfo = await chatUtil.getCookie('roomInfo')
        // if(roomInfo && roomInfo.id && roomInfo.id !== ''){
        //     params.roomid = roomInfo.id
        // }

        // params.subTopic = subTopic
        // this.sendMessage({action:'subscribe',topic:subTopic})
        // this.sendMessage({action:'subscribe',topic:'callback'})
        // await this.checkRoom(params)
        // const originUrl = window.location.origin
        // window.history.replaceState({},document.title,originUrl)

    }
    /**
     * 채팅방 상태 체크 함수
     * @param {*} data 
     */
    async checkRoom(data){
        let params  = await chatUtil.setCommonParams(data)
        await this.sendMessage({action:'publish',topic:'checkRoom',data:params})
    }

    /**
     * 특정 채팅 블럭
     * @param {*} data 
     */
    async chatblock(data){
        const id  = `chat_${data.data.id}`
        const obj = document.getElementById(id)
        obj.textContent = data.data.dataBlock
    }

    /**
     * 사용자 로그인 함수
     * @param {*} data 
     */
    async customerLogin(data){
        const _customerInfo = {
            payload :data.data.payload,            
            mallId:data.data.mallId,
            customerId:data.data.customerId
        }
        workFlag = data.data.workFlag
        if(!workFlag){
            $('.call-operator').hide()
            // $('.online-inquiry').show()
        }else{
            $('.call-operator').show()
            // $('.online-inquiry').hide()
        }
        chatUtil.setLocalInfo('customerInfo',_customerInfo)

        let params = {
            topic:'checkRoom',
            subTopic:'initCheckRoom',
            customerId:_customerInfo.customerId,
            userkey:_customerInfo.customerId,
            chatGb:'GPT'
        }
        await this.checkRoom(params)
    }

    
    

    /**
     * util에서 worker on message으로 전달받은 데이터를 기반으로 분기 처리하는 함수
     * @param {*} event 
     */
    async onmessage(event){
        const { action, topic, data } = event.data;
        let  _data = JSON.parse(data)
        if(action === 'event'){
            if(topic === 'customerLogin'){
              this.customerLogin(_data)
            }else if(parseInt(topic) === parseInt(roomInfo.roomid)){
                const chatData = _data.data[_data.data.length -1]
                await setChatData(chatData,_data)
                if(_data.triggerMent){
                    const object =[{prefix:'#',objNm:'input-chat-text',value:'disabled'},{prefix:'#',objNm:'send-chat',value:'disabled'}]
                    await chatUtil.elementControl(object)
                }
            }else if(topic === 'chatList'){
                let list = _data.data.filter((d)=> {return d.name != 'chat_system'})
                if(_data.subTopic && _data.subTopic !== 'checkRoom' && _data.subTopic !== ''){
                    list = await list.filter((d)=>{return d.type != 'chatbot'})
                }
                if(list && list.length > 0){
                    for(let i = 0 ; i < list.length ; i++){
                        let chat = list[i]
                        await setChatData(chat)
                    }
                }
            }else if(topic === 'block'){
                const blockData = _data.data[_data.data.length-1]
                setChatData(blockData)
                const topic = 'expired'
                const params = chatUtil.setCommonParams({roomid:_data.data.roomid})
                this.sendMessage({action:'publish',topic,data:params})
            }else if(topic === 'receiveSurvey'){
                const object = [
                    {prefix:'.',objNm:'pop',value:'hide'},
                    {prefix:'.',objNm:'pop-dim',value:'show'},
                    {prefix:'.',objNm:'satisfaction',value:'show'},
                    {prefix:'.',objNm:'call-operator',value:'hide'},
                    {prefix:'.',objNm:'chat-end',value:'hide'}
                ]
                chatUtil.elementControl(object)
            }else if(topic === 'image'){
                const id = `file_${_data.id}`
                let src = `/assets/images/del_img.png`
                if(_data.data === '/images/del_img.png'){
                    $(`#${id}`).attr('src',src)
                }
            }else if(topic === 'chatblock'){
                this.chatblock(_data)
            }else if(topic === 'expired'){
                this.expired(_data)
            }else if(topic === 'stCouns'){
                this.setDefaultTopics(_data.roomid)
                $('.progress').hide()
                await chatUtil.setLocalInfo('roomInfo',_data)
                if(_data.dupFlag === 'Y'){
                    await this.checkRoom({roomid:_data.roomid,subTopic:''})
                }
            }else if(topic === 'close'){
                await chatUtil.chatClose()
            }
            //develop code
            else if(topic === 'systemfailure'){
                let data = {
                    textContent:'GPT 장애로 인해 GPT 채팅을 종료합니다.\r\n채팅을 다시 시도하여 시나리오 봇을 이용 해주세요',
                    buttons:[
                        {class:'end-chat',textContent:'확인'}
                    ]
                }
                makeDom.modalHandle(data)
            }
        }else{
            if(topic === 'callback' && customerInfo.customerId === _data.customerId){
                let type = (_data.subTopic && _data.subTopic != '') ? _data.subTopic : _data.topic
                type = (type.indexOf('_') != -1) ? type.split('_')[0] : type
                if(type === 'initCheckRoom'){
                    mqttCallback.initCheckRoom(_data)
                }else if(type === 'delivery'){
                    mqttCallback.openDeliveryTracking(_data)
                }else if(type == 'operatorCall'){
                    mqttCallback.operatorCall(_data)
                }else if(type ==='checkRoom' || type === 'reconnect' || type === 'checkconnect' ||type =='operatorCallsub'){
                    mqttCallback.checkRoom(_data)
                }else if(type === 'fallbackblock'){
                    mqttCallback.fallbackblock(_data)
                }else if(type === 'error'){
                    console.error(`error=>${JSON.stringify(_data)}`)
                }else if(type === 'callbackSurvey'){
                    const data = {
                        textContent:'평가가 완료되었습니다.',
                        buttons:[{class:'callback-survey',textContent:'종료할게요'}]
                    }
                    $('.satisfaction').css('display','none')
                    makeDom.modalHandle(data)
                }else if(type === 'dupCheck'){
                    const _dupData = {
                        topic:'checkRoom',
                        subTopic:'',
                        customerId:customerInfo.customerId,
                        userkey:customerInfo.cusetomerId,
                        roomid:_data.id,
                        chatGb:'GPT'
                    }
                    this.setDefaultTopics(_data.id)
                    await this.checkRoom(_dupData)
                }
            }
        }
    }



    /**
     * worker로 메시지 전달하는 함수
     * @param {*} params 
     */
    async sendMessage(params){
        const action = params.action
        const topic = params.topic
        if(action === 'subscribe'){
            if(!subscribeTopics.includes(topic)){
                subscribeTopics.push(params.topic)
            }
            mqttWorker.postMessage(params)
        }else if(action === 'publish'){
            if(topic === 'sendMessage'){ 
                const chatListParams = chatUtil.setCommonParams({topic:'getChatList',subTopic:'sendMessage',roomid:roomInfo.roomid})
                mqttService.sendMessage({action:'publish',topic:'getChatList',data:chatListParams})
            }
            setTimeout(() => {
                mqttWorker.postMessage(params)    
            }, 500);
        }else{
            mqttWorker.postMessage(params)
        }
    }

    /**
     * 채팅 종료 및 설문 조사 실시 함수
     * @param {*} data 
     */
    async expired(data){     
        likehateAction = false
        $('.suggestion').remove()
        $('.inactive').remove()
        $('.call-operator').hide()
        $('.orderSelectItem').hide()
        $('.repairSelectItem').hide()
        // if((operatorFlag && !surveyFlag)  || (data.subTopic == 'expiredForce' || data.subTopic == 'trigger' || data.subTopic === 'customerExpired'|| data.subTopic === 'sessionTimeout')){
        //     openSurvey(data.subTopic)
        // }else if(data.subTopic === 'NotOperatorSessionTimeout'){
            $('#input-chat-text').prop('placeholder','대화가 종료되었습니다.')
            const object = [
                {prefix:'.',objNm:'call-operator',value:'hide'},
                {prefix:'#',objNm:'input-chat-text',value:'disabled'},
                {prefix:'#',objNm:'send-chat',value:'disabled'},
                {prefix:'.',objNm:'chat-end',value:'hide'},
                {prefix:'.',objNm:'pop',value:'hide'},
                {prefix:'.',objNm:'pop-dim',value:'hide'},
                {prefix:'.',objNm:'satisfaction',value:'hide'},
            ]
            isReload = false
            chatUtil.elementControl(object)
            // mqttService.socketDisconnect()
        // }else{
        //     await chatUtil.chatClose()
        // }
    }

    /**
     * 채팅 시 기본 구독 함수
     * @param {*} roomid 
     */
    setDefaultTopics(roomid){
        this.sendMessage({action:'subscribe',topic:'callback'})
        this.sendMessage({action:'subscribe',topic:roomid})
        this.sendMessage({action:'subscribe',topic:roomid+""})
        this.sendMessage({action:'subscribe',topic:`chatList_${roomid}`})
        this.sendMessage({action:'subscribe',topic:`expired_${roomid}`})
        this.sendMessage({action:'subscribe',topic:`chatblock_${roomid}`})
        this.sendMessage({action:'subscribe',topic:`image_${roomid}`})
        this.sendMessage({action:'subscribe',topic:`operatorCall_${roomid}`})
        this.sendMessage({action:'subscribe',topic:`read0_${roomid}`})
        this.sendMessage({action:'subscribe',topic:`close_${roomid}`})
        this.sendMessage({action:'subscribe',topic:`block_${roomid}`})
        //develop code
        this.sendMessage({action:'subscribe',topic:`systemfailure`})
    }

    /**
     * 소켓연결 끊기
     */
    socketDisconnect(){
        this.sendMessage({action:'disconnect'})
    }

    /**
     * 소켓 재연결 함수
     * @param {*} data 
     */
    async reconnect(data){
        const roomid = roomInfo.roomid
        const subTopic = data.subTopic||'reconnect'
        const params = await chatUtil.setCommonParams({roomid,subTopic})
        mqttService.checkRoom(params)
    }

    /**
     * 소켓 연결 체크 함수
     */
    async checkconnect(){
        const action = 'checkconnect'
        this.sendMessage({action})
    }

    /**
     * 채팅방 기준 소켓 연결 체크 함수
     * @param {*} data 
     */
    async checkconnectService(data){
        if(data){
            const roomid = roomInfo.roomid
            const subTopic = 'checkconnect'
            const params =  await chatUtil.setCommonParams({roomid,subTopic})
            this.checkRoom(params)
        }
    }

}

const mqttService = new MqttService();

