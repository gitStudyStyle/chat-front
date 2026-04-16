class MqttCallback{
    /**
     * 최초 진입 시 고객 정보기준으로 진행 채팅룸 상태체크
     * @param {*} data 
     */
    async initCheckRoom(data){
        if(data.state === 'CHAT' || data.state === 'GPT'){
            $('.progress').hide();
            operatorFlag = (data.state === 'CHAT') ? true :false
            isReload = (data.state === 'CHAT') ? false:true
            const fileValue = (operatorFlag) ? 'enabled' : 'disabled'
            const callOperator = (!operatorFlag && workFlag) ? 'show' : 'hide'
            const object = [{prefix:'#',objNm:'file',value:fileValue},{prefix:'.',objNm:'call-operator',value:callOperator}]
            chatUtil.elementControl(object)
            const roomInfo = {...data.data,...{roomid:data.data.id,state:data.state}}
            chatUtil.setLocalInfo('roomInfo',roomInfo)
            const roomid = data.data.id 
            mqttService.setDefaultTopics(roomid)
            const chatListParams = chatUtil.setCommonParams({topic:'getChatList',roomid})
            await mqttService.sendMessage({action:'publish',topic:'getChatList',data:chatListParams})
        }else{
            $('.auto-sample').show()
            let params = chatUtil.setCommonParams({topic:'reference',sessionId:`${customerInfo.customerId}_${new Date().getTime()}`})
            params.payload = customerInfo.payload
            console.info(`reference params => ${JSON.stringify(params)}`)
            await mqttService.sendMessage({action:'subscribe',topic:`stCouns_${customerInfo.customerId}_${params.sessionId}`})
            await mqttService.sendMessage({action:'publish',topic:params.topic,data:params})
        }
    }

    /**
     * 배송조회 팝업 함수(코오롱 사용)
     * @param {*} data 
     */
     openDeliveryTracking (data) {
        const userAgent = navigator.userAgent || navigator.vendor || window.opera
        const iosFlag = /iPad|iPhone|iPod/.test(userAgent) && !window.MSStream;
        data.iosFlag = iosFlag
        let _data = JSON.stringify(data)
        const q = window.btoa(_data)
        if(iosFlag){
            window.location.href = `delivery.html?q=${q}`
        }else{
            const popupW = 600
            const popupH = 1000
            let left = Math.ceil((window.screen.width - popupW)/2);
            let top = Math.ceil((window.screen.height - popupH)/2);
            if(invoicePopup || (invoicePopup && !invoicePopup.close)){
                invoicePopup.close()
            }
            
            invoicePopup = window.open(`delivery.html?q=${q}`,data.invoiceNo,'width='+popupW+',height='+popupH+',left='+left+',top='+top+',scrollbars=yes,resizable=no,toolbar=no,titlebar=no,menubar=no,location=no')	
        }
    }

    /**
     * 상담사 연결 후 콜백으로 화면 요소 핸들링 함수
     * @param {*} data 
     */
    async operatorCall(data){
        if(data.code == 'OK'){
            operatorFlag = true
            isReload = false
            $('.call-operator').hide()
            $('#file').attr('disabled',false)
            $('#fileBtn').attr('disabled',false)
            $('.filebox').addClass('on')
            const params  =  chatUtil.setCommonParams({topic:'checkRoom',topic:'operatorCallsub',roomid:roomInfo.roomid})
            await mqttService.sendMessage({action:'publish',topic:params.topic,data:params})
        }else if(data.code == 'OFFTIME'){
            isReload = true
            operatorFlag = false
            const object = [
                {prefix:'.',objNm:'chat-end',value:'hide'},
                {prefix:'.',objNm:'call-operator',value:'hide'},
                {prefix:'#',objNm:'input-chat-text',value:'disabled'},
                {prefix:'#',objNm:'send-chat',value:'disabled'}
            ]
            chatUtil.elementControl(object)
            // const chat = {
            //     type:'system',
            //     message:'상담이 종료 되었습니다.(GPT 종료)',
            //     isoperator:true
            // }
            // await botService.sendMessage(chat)
        }else if(payload.code === 'SYSTEM-ERROR'){

        }
    }

    /**
     * 채팅 룸 체크 후 로직 함수
     * @param {*} data 
     */
    async checkRoom(data){
        console.error(`checkRoom data`,data)
        $('.progress').hide()
        const subTopic = data.subTopic||''
        if(data.state === 'EXPIRED'){
            $('.call-operator').hide()
            const chatListParams = chatUtil.setCommonParams({topic:'getChatList',subTopic,roomid:roomInfo.roomid})
            await mqttService.sendMessage({action:'publish',topic:'getChatList',data:chatListParams})
            if(!historyMode && operatorFlag ){
                // setTimeout(() => {
                //     openSurvey('trigger')
                // }, 500);
            }else{
                likehateAction = false
                $('.suggestion').remove()
                $('.inactive').remove()
                $('.call-operator').hide()
                $('.orderSelectItem').hide()
                $('.repairSelectItem').hide()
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
            }

        }else if(data.state === 'GPT' || data.state === 'CHAT'){
            data.data.roomid = data.data.id||''
            await chatUtil.setLocalInfo('roomInfo',data.data)
            const chatListParams = chatUtil.setCommonParams({topic:'getChatList',subTopic,roomid:roomInfo.roomid})
            await mqttService.sendMessage({action:'publish',topic:'getChatList',data:chatListParams})
        }
    }


    /**
     * 코오롱 시나리오 봇 클릭 함수(미사용)
     * @param {*} data 
     */
    async fallbackblock(data){
        let chatbotParams = {topic:'sendChatbot',roomid:roomInfo.id,id:pId}
        chatbotParams = chatUtil.setCommonParams(chatbotParams)
        await mqttService.sendMessage({action:'publish',topic:chatbotParams.topic,data:chatbotParams})
    }

    submitMessage(data){

    }
}

const mqttCallback = new MqttCallback()