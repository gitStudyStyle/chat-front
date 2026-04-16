let properties={};
let chatInfo = {lastChatUser:'',timeFlag:false,lastChatTime:''}; // 채팅정보
let customerInfo = {}; // 고객사에서 받는 고객정보 
let roomInfo = {};
let channelInfo = {}
let currentChatbotBlock={}
let apiBlock = []
let operatorFlag = false
let surveyFlag = false
let surveyText = ''
let subscribeTopics = []
let selectedInfo = {}
let invoicePopup;
let statusArr = []
let historyMode = false
let instanceTimer;
let mqttWorker;
let pId = ''
let visibleIntervalId = 0
let deliveryInfo
let productList=[]
let receiptList = []
let suggestionFlag = false
let isReload = false
let clientOs =''
let likehateAction = true
let workFlag = true
let clickConsent = false
let siteCode='',callGb=''
let getSuggestionFlag = false;
let osFlag = false;

window.onload = function(){
    var _ua = navigator.userAgent.toLowerCase();
    if (_ua.indexOf("purpletouch") > -1 && _ua.indexOf("android") > -1) {
        window.location.href = "ptapp://ui.navigation/setPullToRefreshEnabled?param=" + encodeURIComponent(JSON.stringify({ enabled: false }));
    }
}





$(document).ready(function(){
    $(window).keydown(function (e) {
        //새로고침 차단
        if (e.which === 116) { 
            isReload = true;
            if (typeof event == "object") {
                event.keyCode = 0;
            }
            return false;
        } else if (e.which === 82 && e.ctrlKey) {
            isReload = true;
            return false;
        }
    });
    // 로딩바 노출
    $('.progress').show()

    // mobile 체크 후 css 수정
    osFlag = chatUtil.checkMobile()
    if(osFlag){
        $('.chat-content').css('min-width','initial')
        // $('.chat-content').css('min-width','100vw')
    }
    clientOs = chatUtil.checkOS()
    //os 별 폰트 사이즈 조정
    if(clientOs === 'ios'){
        // window.alert('ios font size change')
        $('#input-chat-text').css('font-size','16px')
    }

    // const urlParams = new URLSearchParams(window.location.search)
    // if(!urlParams.has('payload')){
    //     let data = {
    //         textContent:`비정상 접근입니다.\r\n이동의 즐거움로 이동 합니다.`,
    //        buttons:[
    //         {class:'movekolon',textContent:'확인'}
    //         // {class:'end-chat',textContent:'종료할게요'}
    //        ]
    //     }
    //     makeDom.modalHandle(data)
    //     return false
    // }

    // const query = new URLSearchParams(window.location.search.substring(1))
    // const customerId = query.get('customerId')
    // if(customerId && customerId != ''){
    //     historyMode = true
    // }
    const url = window.location.href
    let str = url.split('?')[1]
    //url query string 에 두번째 배열의 값이 없으면 비회원이 정보 입력 후 진입 했다고 판단하여 nonMemberInit 함수 실행하여 Session Storage 정보 취득
    if(!str){
        chatUtil.nonMemberInit()
    }else{
        chatUtil.setInitData(str)
    }
    // chatUtil.employeeText(str)
    
    $('#input-chat-text').click(async ()=>{
        setTimeout(() =>{
            if(clientOs === 'ios'){
                $('.chat-wrap').height(window.visualViewport.height);
                $('.chat-content').css('overscroll-behavior', 'none');
                $('body, html').css({'overscroll-behavior' : 'none', 'overflow' : 'hidden'});
                $(document).scrollTop(0);
            }
        },300)
    })
    $('#input-chat-text').focus(async ()=>{
        await chatUtil.chatRead()
    //     setTimeout(() =>{
    //         if(clientOs === 'ios'){
    //             $('.chat-wrap').height(window.visualViewport.height);
    //             $(document).scrollTop(0);
    //         }
    //     },300)
    })
    $('#input-chat-text').blur(() => {
        if(clientOs === 'ios'){
            $('.chat-wrap').height('100dvh'); 
            $('.chat-content').css('overscroll-behavior', 'initial');
            $('body, html').css({'overscroll-behavior' : 'initial', 'overflow' : 'auto'});
 
        }
    });

    /**
     * 온라인 문의 접수 창이동(타 프로젝트)
     */
    $('.online-inquiry').click(async ()=>{
        const url = properties.link.onlineInquiry
        await chatUtil.openWindowpop(url)
    })

    /**
     * 설문 발송함수
     */
    $('.survey-submit').click(async(e) =>{
        const optional = $('input[name="score"]:checked').val()
        let descriptive = ''

        if(surveyText.length > 0 ){
            for(let i = 0 ; i < surveyText.length ; i++){
                descriptive += (i === 0) ? surveyText[i] : `,${surveyText[i]}`
            }

        }
        const topic = 'sendSurvey'
        const subTopic = 'callbackSurvey'
        const params = await chatUtil.setCommonParams({roomid:roomInfo.id,optional,descriptive,topic,subTopic})
        await mqttService.sendMessage({action:'publish',topic,data:params})
    })

    /**
     * 메시지 전송
     */
    $('.chat-send').click(async (e)=>{
        const objId = e.target.id
        if(objId === 'send-chat'){
            // if(clientOs === 'ios'){
            //     alert('send clikc')
            // }
            const text = $('#input-chat-text').val()
            customerSendChat(text)
        }else if(objId === 'survey-send'){
            const optional = $('input[name="score"]:checked').val()
            const descriptive = $('#input-survey-text').val()
            const topic = `sendSurvey`
            const subTopic = `callbackSurvey`
            const params = await chatUtil.setCommonParams({roomid:roomInfo.id,optional,descriptive,topic,subTopic})
            await mqttService.sendMessage({action:'publish',topic,data:params})
        }
    })

    /**
     * 채팅 종료(미사용)
     */
    $('.end-chat').click(async ()=>{
        // const object = [
        //     {prefix:'.',objNm:'pop',value:'hide'},
        //     {prefix:'.',objNm:'pop-dim',value:'hide'},
        //     {prefix:'.',objNm:'satisfaction',value:'hide'}
        // ]
        // const topic = 'expired'
        // const subTopic = (operatorFlag) ? 'customerExpired' : 'chatbotExpired'
        // const params = await chatUtil.setCommonParams({roomid:roomInfo.roomid,topic,subTopic})

        // await chatUtil.elementControl(object)
        // await mqttService.sendMessage({action:'publish',topic,data:params})
    })

    /**
     * 채팅입력창 키 이벤트
     */
    $('#input-chat-text').on('keydown', function(e) {
        const keycode = e.keyCode;
        let text = e.target.value;
        if (keycode === 13) {
            if(e.shiftKey){
                e.preventDefault();
                let caretPosition = this.selectionStart;
                let newText = text.substring(0, caretPosition) + "\n" + text.substring(caretPosition);
                e.target.value = newText;
                this.selectionStart = this.selectionEnd = caretPosition + 1; 
                e.preventDefault(); 
            }else{
                const loading = $('.loading-view')
                if(loading && loading.length > 0 && loading.css('display') !== 'none'){
                   return false 
                }else{
                    customerSendChat(text);
                    e.preventDefault(); 
                }
            }
        }
      });
    /**
     * 상담사 연결 버튼 클릭
     */
    $('.call-operator').click(async (event)=>{
        if(properties.consentFlag){
            // const _roomInfo = await chatUtil.getCookie('roomInfo')
            const _roomInfo = await sessionStore.get('roomInfo')
            const params = {roomid:_roomInfo.id,projCd:_roomInfo.projCd,channelId:_roomInfo.channelId}
            const response = await botService.conscentCheck(params)
            console.info(`response =>${JSON.stringify(response) }`)
            await makeDom.gptChat(response.data.data.data)
            const object = [{prefix:'#',objNm:'input-chat-text',value:'disabled'},]
            chatUtil.elementControl(object)
        }else{
            $('.call-operator').hide();
            operatorCall()
        }
    })

    /**
     * Suggestion 버튼 클릭
     */
    $('.initBtn').click(function() {
        const $button = $(this)
        let text = `${$button.find('p').first().text()} ${$button.find('p').eq(1).text()}`
        customerSendChat(text)
    })

    /**
     * 파일 업로드 
     */
    $('#fileBtn').on('click', async function (e) {
        e.preventDefault();
        // let granted = false
        if (roomInfo.alive != 1 || !operatorFlag) return;
        // if(osFlag){
        //     granted = await requestImagePermission();
        // }else{
        //     granted = true
        // }
        // if (!granted) {
        //     alert('이미지 접근 권한이 필요합니다.');
        //     return;
        // }

        openFileSelector();
    });


    /**
     * 채팅 종료 버튼 클릭
     */
    $('.back').click(()=>{
        if(surveyFlag){
            const object  = [
            {prefix:'#',objNm:'send-chat',value:'disabled'},
            {prefix:'#',objNm:'input-chat-text',value:'disabled'},
            {prefix:'.',objNm:'chat-end',value:'hide'},
            {prefix:'.',objNm:'call-operator',value:'hide'},
            {prefix:'.',objNm:'pop',value:'hide'},
            {prefix:'.',objNm:'pop-dim',value:'hide'},
            {prefix:'.',objNm:'satisfaction',value:'hide'},

        ]
  
          chatUtil.elementControl(object)
          mqttService.socketDisconnect()
          // _mqtt.client.disconnect()
          // window.open('', '_self', '');
          // window.close();
            window.open('', '_self', '');
            window.close();
        }else{
            let data = {
                textContent:`채팅을 종료하시면\r\n더이상 상담을 진행하실 수 없어요.\r\n채팅을 종료 하시겠습니까?`,
               buttons:[
                {class:'btn-line continue-chat',textContent:'계속할게요'},
                {class:'end-chat',textContent:'종료할게요'}
               ]
            }
            makeDom.modalHandle(data)
        //   $('.pop-dim').show();
        //   $('.pop').show();
        }
        // console.info(`ssssssssssssss`)
        // $('.chat-end').click()
    })

    /**
     * 파일 선택 시 트리거 이벤트로 클릭
     */
    function openFileSelector() {
        $('#file').trigger('click');
    }

    /**
     * 실제 파일 요소 변경 로직
     */
    $('#file').on('change', async function(){
        if(roomInfo.alive != 1 || !operatorFlag){
            return false
        }
        let file = $(this)[0].files[0]
        if (!/image/i.test(file.type)) {
            alert("옳바르지 않은 파일 형식입니다.");
            return false;
        }

        if(Number(file.size) > 5000000){
            alert('파일 크기는 5MB 미만입니다.')
            return false
        }

        const url = `${properties.botController}/api/v1/bot/chat/fileupload`
    
        let formData = new FormData()
        formData.append('file',file)
        formData.append('projCd',roomInfo.projCd)
        formData.append('targetType','chat')
        formData.append('target',roomInfo.id)
        const headers ={
            'Content-Type':'multipart/form-data'
        }
        const options = {
            url,
            method:'POST',
            headers,
            data:formData
        }
        try{
            const response = await chatUtil.axios(options)
            if(response.code != 'OK'){
                alert('파일 업로드에 실패 하였습니다.')
                return false;
            }else{
                const topic = 'sendMessage'
                const params = await chatUtil.setCommonParams({roomid:roomInfo.id,topic,isoperator:0,message:response.data.data||'',type:'file',filename:file.name})
                await mqttService.sendMessage({action:'publish',topic,data:params})
    
            }
        }catch(error){
            console.info(`파일 업로드중 오류가 발생 하였습니다.`)
            return false;
        }finally{
            $('#file').val('')
        }
       
    })

    /**
     * 이미지 상세 모달 닫기
     */
    $('.img-detail-close').click(()=>{
        const data = {gb:'close',src:''}
        imageModal(data)
    })

    /**
     * 브라우저 종료 시 채팅방 종료 처리
     */
    window.addEventListener('beforeunload',async function(event){
        if(!isReload || operatorFlag){
            return false
        } 
        const topic = 'expired'
        const subTopic = (operatorFlag) ? 'customerExpired' : 'chatbotExpired'
        let params = {
            roomid:roomInfo.id,
            topic,
            subTopic
        }
     
        const url = `${properties.botController}/api/v1/bot/chat/browserExit/${roomInfo.id}`
        window.navigator.sendBeacon(url,params)

    })
})




/**
 * GPT 연동 채팅 전송
 * @param {*} text 
 */
const customerSendChat = async (text) =>{
    if(text === undefined || text === null || text === ''){
        return false
    }else{        
        $('#input-chat-text').val('')
        if(operatorFlag){
            // const _roomInfo = await chatUtil.getCookie('roomInfo')
            const _roomInfo = await sessionStore.get('roomInfo')
            const topic = 'sendMessage'
            let sendChatParams = {roomid:_roomInfo.roomid,topic,isoperator:0,message:text,type:'chat'}
            sendChatParams = await chatUtil.setCommonParams(sendChatParams)
            await mqttService.sendMessage({action:'publish',topic,data:sendChatParams})
        }else{
            const mainBtn = document.querySelector('.auto-sample')
            if(mainBtn){
                const mainBtnDisplay = getComputedStyle(mainBtn).display
                if(mainBtnDisplay === 'flex'){
                    mainBtn.style.visibility = 'hidden'
                }
            }
            let intentParam = {
                topic:'customerSendMessage',
                roomid:roomInfo.id,
                query:text,
                message:text,
                type:'chat',
                itent:roomInfo.intent||'',                
            }
            if(getSuggestionFlag){
                intentParam.getSuggestionFlag = getSuggestionFlag
            }
            if(selectedInfo && selectedInfo.orderNo){
                intentParam.productInfo = selectedInfo
            }
            intentParam = await chatUtil.setCommonParams(intentParam)
            getSuggestionFlag = false
            await botService.checkIntent(intentParam)
        }
    }
    
}


function requestImagePermission() {
    return new Promise((resolve) => {
        window.__onImagePermissionResult = function (granted) {
            resolve(!!granted);
            delete window.__onImagePermissionResult;
        };
        if (clientOs === 'aos') {
            Android.checkImagePermission();
        } else if (clientOs === 'ios') {
            window.webkit.messageHandlers.permission.postMessage({ type: 'image' });
        } else {
            resolve(true);
        }
    });
}

const setChatData = async (data,payload) =>{    
    const chatObj = document.getElementById(`${data.type}_${data.id}`)
    if(chatObj){
        return false
    }
    if(data.customerSpeakerYn === 'Y'){
        $('.auto-sample').hide()
        isReload = true
    }
    const object = [{prefix:'#',objNm:'send-chat',value:'enabled'},{prefix:'.',objNm:'call-operator',value:'enabled'}]
    await chatUtil.elementControl(object)
    if(data.type !== 'chat-sel' && data.type !== 'chat-link'){
        $('.chat-faq-list').remove()
        $('.orderselect-btn').remove()
        $('.repairselsect-btn').remove()

    }
    if(data.type == 'GPT' || data.type == 'gpt'){
        $('.loading-view').remove()
        suggestionFlag = false
        $('#input-chat-text').prop('placeholder','메시지를 입력 하세요')
        $('#input-chat-text').focus()
        setTimeout(()=>{
            $('#input-chat-text').select()
        },10)
        const obj = [{prefix:'#',objNm:'input-chat-text',value:'enabled'},{prefix:'#',objNm:'send-chat',value:'enabled'}]
        await chatUtil.elementControl(obj)
        await makeDom.gptChat(data)
    }else if(data.type == 'chat'){    
        if(data.isoperator){
            await makeDom.operatorChat(data)
        }else{
            await makeDom.customerChat(data)
        }
    }else if(data.type == 'system'){
        if(data.isoperator == 1){
            if(data.chatbotblock === 'main'){
                await makeDom.initData(data)
            }else{
                await makeDom.operatorChat(data)
            }
        }else{
            await makeDom.customerChat(data)    
        }
    }else if(data.type == 'image' || data.type == 'file'){
        if(!data.isoperator ){
            await makeDom.customerChat(data)
        }else{
            await makeDom.operatorChat(data)
        }
    }else if(data.type == 'chatbot' ){
        await  makeDom.botChat(data,payload)
    }else if(data.type === 'block'){
        if(data.isoperator === 1){
            await makeDom.operatorChat(data)
        }else{
            await makeDom.customerChat(data)
        }
    }else if(data.type == 'template'){
        await makeDom.operatorChat(data)
    }
}

const sendChatbot = async (e) =>{
    const str = e.target.id
    const arr = str.split('|')
    const type = arr[1]
    // const roomInfo = await chatUtil.getCookie('roomInfo')
    const roomInfo = await sessionStore.get('roomInfo')
    let chatbotParams = {
        topic:'',
        roomid : roomInfo.id,
        id:arr[0],
        type
    }
    pId = arr[0]
    submitChatbot(chatbotParams)


}


const selectOrderItem = async (data) =>{
    const intent = roomInfo.intent
    let link = ''
    let selectInfo ={}
    let message = ''
    let messageParams
    if(intent === '109'){
        selectInfo = await receiptList.filter((d)=>{return d.mendNo == data.mendNo})
        selectInfo = selectInfo[0]

        // let _intent  = (selectInfo.siteId && selectInfo.siteId !== '') ? `109_${selectInfo.siteId}` : '109_0'
        let _intent
        if(selectInfo.siteId && selectInfo.siteId !== ''){
            if(selectInfo.siteId === '105'){
                _intent = `109_${selectInfo.siteId}`
            }else{
                _intent = `109_133`
            }
        }else{
            _intent = `109_0`
        }
        link = properties.link[`${_intent}`]
        for(const[key,value] of Object.entries(data)){
            link = link.replace(`{${key}}`,`${value}`)
        }
        await chatUtil.openWindowpop(link)
        message = `접수번호 ${data.mendNo}`
    }else{
        if(intent === '103'){
            const params = {
                isUseGoodsFlow:data.isUseGoodsFlow,
                customerId:customerInfo.customerId,
                invoiceNo:data.invoiceNo,
                logisticsCode:data.deliveryVenderCode,
                url:`${properties.apiUrl}/api/v1/chat/getDeliveryInfo`
            }        
            mqttCallback.openDeliveryTracking(params)
        }else{
            link = properties.link[`${intent}`]
        
            for(const [key,value] of Object.entries(data)){
                link = link.replace(`{${key}}`,`${value}`)
            }
         
            await chatUtil.openWindowpop(link)
        }
        selectInfo = productList.filter((d)=>{return data.orderNo === d.orderNo })
        selectInfo = selectInfo[0]
        let entry = selectInfo.entry.filter((d)=>{return data.entryPk === d.entryPk})
        selectInfo.entry = entry
        selectInfo.link =link
        message = data.productNm
    }
    messageParams = {type:'chat-sel',message,chatbotapidata:JSON.stringify(selectInfo),intent}
    const response = await botService.sendMessage(messageParams)
    if(response.code === 'OK'){
        selectedInfo = {}
    }
    selectedInfo = {}
    
}


const sendApiChatbot =  async (data) =>{
    let chatbotParams = {
        topic:'sendChatbot',
        roomid : roomInfo.roomid,
        id:data.text,
        replaceMap: data.replaceMap
    }
    chatbotParams = await chatUtil.setCommonParams(chatbotParams)
    await mqttService.sendMessage({action:'publish',topic:chatbotParams.topic,data:chatbotParams})
}


const submitChatbot = async (chatbotParams) =>{
    const type = chatbotParams.type
    if(type != 'L'){
        $('.swiper-slide-active').removeClass('swiper-slide-active')
        $('.swiper-button-next').removeClass('swiper-button-next')
        $('.swiper-button-prev').removeClass('swiper-button-prev')
        let object = [
            {prefix:'.',objNm:'chatbot-button',value:'disabled'},
            {prefix:'.',objNm:'common-chatbot-button',value:'disabled'},
            {prefix:'.',objNm:'orderSelectItem',value:'disabled'},
        ]
        await chatUtil.elementControl(object)
    }
    if(type == 'B' || type == 'M'){
        chatbotParams.topic = 'sendChatbot'
        chatbotParams = await chatUtil.setCommonParams(chatbotParams)
        await mqttService.sendMessage({action:'publish',topic:chatbotParams.topic,data:chatbotParams})
    }else if(type =='U'){
        $('#file').attr('disabled',false)
        $('#fileBtn').attr('disabled',false)
        chatbotParams.topic = 'operatorCall'
        chatbotParams.subTopic = `operatorCall_${roomInfo.id}`
        chatbotParams = chatUtil.setCommonParams(chatbotParams)
        await mqttService.sendMessage({action:'subscribe',topic:chatbotParams.subTopic})
        await mqttService.sendMessage({action:'publish',topic:chatbotParams.topic,data:chatbotParams})
    }else if(type == 'L'){
        let url =chatbotParams.id      
        if(url == 'delivery'){
            const data = {
                isUseGoodsFlow:selectedInfo.isUseGoodsFlow,
                customerId:customerInfo.customerId,
                invoiceNo:selectedInfo.invoiceNo,
                logisticsCode:selectedInfo.deliveryVenderCode,
                url:`${properties.apiUrl}/api/v1/chat/getDeliveryInfo`
            }
            mqttCallback.openDeliveryTracking(data)
        }else{
            if(selectedInfo){
                for(const [key,value] of Object.entries(selectedInfo)){
                    url = url.replace(`{${key}}`,value)
                }
            }
            chatUtil.openWindowpop(url)
        }
    }
}

const getChatList = async () =>{
    const url = `${properties.apiUrl}/chat/list`
    const data = {roomid:roomInfo.roomid,chatGb:'GPT'}
    const options = {method:'POST',url,data}
    const response = await chatUtil.axios(options)
    if(response.code == 'OK' && response.data.length > 0){
        $('.chat-content').empty()
        if(channelInfo.botType.indexOf('GPT') != -1){
            await makeDom.infoContent([])
        }
        setTimeout(async () => {
            for(const data of response.data){
                await setChatData(data)
            }
        }, 500);
    }
}


const openSurvey = async (subTopic) => {
    // surveyFlag = true
    // const object = [
    //     {prefix:'.',objNm:'pop',value:'hide'},
    //     {prefix:'.',objNm:'call-operator',value:'hide'},
    //     {prefix:'.',objNm:'pop-dim',value:'show'},
    //     {prefix:'.',objNm:'chat-input',value:'hide'},
    //     {prefix:'.',objNm:'satisfaction',value:'show'}
    // ]
    // await chatUtil.elementControl(object)

    // var satisfactionH = $('.satisfaction').outerHeight()

    // $('.chat-content').css({ 
    //     'height': 'calc(100% - ' + satisfactionH + 'px)',
    //     'min-height': 'calc(100% - ' + satisfactionH + 'px)',
    //   });

    // const obj = $('.chat-chatbot-box').last()
    // obj[0].scrollIntoView({behavior:'smooth'})
}

const imageModal = async (data) =>{
    let object = []
    $('#img-detail').attr('src',data.src)
    if(data.gb === 'open'){
        object = [{prefix:'.',objNm:'pop-dim',value:'show'},{prefix:'.',objNm:'img-pop',value:'show'}]
    }else{
        object = [{prefix:'.',objNm:'pop-dim',value:'hide'},{prefix:'.',objNm:'img-pop',value:'hide'}]
    }
    await chatUtil.elementControl(object)
}



const chatClose = async () =>{
    const topic = 'chatClose'
    const data = await chatUtil.setCommonParams({roomid:roomInfo.id,topic})     
    await mqttService.sendMessage({action:'publish',topic,data})
}

const operatorCall = async () =>{
    const params = {topic:'operatorCall',subTopic:`operatorCall_${roomInfo.id}`,roomid:roomInfo.id}
    const chatbotParams = chatUtil.setCommonParams(params)
    await mqttService.sendMessage({action:'subscribe',topic:chatbotParams.subTopic})
    await mqttService.sendMessage({action:'publish',topic:chatbotParams.topic,data:chatbotParams})
}

const likeHateHandle = async (e) => {
    if(likehateAction){
        let likeYn = '';
        const button = $(e.target).closest('button');
        const oppositeButton = button.hasClass('like') ? button.siblings('.hate') : button.siblings('.like');
        const gb  = button.hasClass('like') ? 'like' : 'hate';
        let likeIcon = `assets/images/ico-like-m.svg`;
        let hateIcon = `assets/images/ico-hate-m.svg`;
        let likeActiveIcon = `assets/images/ico-like-m-on.svg`;
        let hateActiveIcon = `assets/images/ico-hate-m-on.svg`;
        const id = button[0].id;
        if (button.hasClass('active')) {
            likeYn = '';
            button.removeClass('active');
            button.addClass('inactive');
            button.find('img')[0].src = (gb === 'like') ? likeIcon : hateIcon;
        } else {
            button.removeClass('inactive')
            button.addClass('active');
            likeYn = (gb === 'like') ? 'Y' : 'N';
            oppositeButton.removeClass('active');
            oppositeButton.addClass('inactive');
            button.find('img')[0].src = (gb === 'like') ? likeActiveIcon : hateActiveIcon;
            oppositeButton.find('img')[0].src = gb === 'like' ? hateIcon : likeIcon;
        }
    
        // 메시지 전송
        const topic = 'likeHate';
        let _roomInfo = await sessionStore.get('roomInfo');
        let params = await chatUtil.setCommonParams({ topic, id, roomid: _roomInfo.id, isoperator: true, likeYn });
        await mqttService.sendMessage({ action: 'publish', topic, data: params });
    }
}
// const likeHateHandle = async (e) => {
//     let likeYn = ''
//     const button = $(e.target).closest('button')
    
//     // const oppositeButton = button.hasClass('like') ? button.siblings('.hate') : button.siblings('.like')
//     const oppositeButton = button.hasClass('like') ? button.find('.hate') : button.find('.like'); 
//     const gb  = button.hasClass('like') ?  'like' : 'hate'
//     let likeIcon = `assets/images/ico-like-m.svg`
//     let hateIcon = `assets/images/ico-hate-m.svg`
//     let likeActiveIcon = `assets/images/ico-like-m-on.svg`
//     let hateActiveIcon = `assets/images/ico-hate-m-on.svg`
//     const id = button[0].id
//     console.info(`id`,id)
//     if(button.hasClass('active')){
//         likeYn = ''
//         button.removeClass('active')
//         button.find('img')[0].src = (gb === 'like') ? likeIcon : hateIcon
//     }else{
//         button.addClass('active')
//         likeYn = (gb === 'like') ? 'Y' : 'N'
//         oppositeButton.removeClass('active')        
//         button.find('img')[0].src = (gb === 'like') ? likeActiveIcon : hateActiveIcon
//         oppositeButton.find('img')[0].src = gb === 'like' ? hateIcon : likeIcon;
//     }
//     const topic = 'likeHate'
//     let _roomInfo = await chatUtil.getCookie('roomInfo')
//     let parmas = await chatUtil.setCommonParams({topic,id,roomid:_roomInfo.id,isoperator:true,likeYn})
//     await mqttService.sendMessage({action:'publish',topic,data:parmas})
// }


const modalBtnClick = async (actionClass) =>{
    if(actionClass === 'continue-chat'){
        $('.pop-dim').hide();
        $('.pop').hide();
    }else if(actionClass === 'end-chat'){
        const object = [
            {prefix:'.',objNm:'pop',value:'hide'},
            {prefix:'.',objNm:'pop-dim',value:'hide'},
            {prefix:'.',objNm:'satisfaction',value:'hide'}
        ]
        const topic = 'expired'
        const subTopic = (operatorFlag) ? 'customerExpired' : 'chatbotExpired'
        const params = await chatUtil.setCommonParams({roomid:roomInfo.roomid,topic,subTopic})

        await chatUtil.elementControl(object)
        await mqttService.sendMessage({action:'publish',topic,data:params})
    }else if (actionClass === 'callback-survey'){
        chatUtil.chatClose()
    }else if(actionClass === 'movekolon'){
        window.location.href='https://www.kolonmall.com'
    }
}

const onUploadFileHandler = async () =>{

}