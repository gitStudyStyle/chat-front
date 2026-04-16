let properties={};
let chatInfo = {lastChatUser:'',timeFlag:false,lastChatTime:''}; // 채팅정보
let customerInfo = {}; // 고객사에서 받는 고객정보 
let roomInfo = {};
let channelInfo = {}
let currentChatbotBlock={}
let apiBlock = []
let operatorFlag = false
let surveyFlag = false
let subscribeTopics = []
let selectedInfo = {}
let invoicePopup;
let statusArr = []
$(document).ready(function (){
    $.getJSON(`/config.json`,async function(data){
        $.each(data,function(key,value){
            properties[`${key}`] = value
        })
        checkSesion()
    }).fail(function(jqxhr,textStatus,error){
        console.error(`[ERROR] config Fail.. ${error}`)
    })
})


const checkSesion = async ()=>{
    const locationArr = window.location.pathname.split('/')
    const roomid = locationArr[locationArr.length -1].split('?')[0]
    // const query = new URLSearchParams(window.location.search.substring(1))
    // const payload = query.get("payload")
    // const data = {payload}
    // const options = {
    //     url:`${properties.apiUrl}/api/v1/chat/checkSession`,
    //     data,
    //     method:'POST'
    // }

    // const response = await chatUtil.axios(options)
    // if(response.data.data.code === 'OK'){
        const params = {gb:'01',projCd:'KOLON',channelId:'',mallId:'',roomid,hisSeq:roomid,chattype:'02',userId:''}
        getChatData(params)
    // }else{
    //     const chatParams = {type:'system',data:'로그인 인증 시간이 만료 되었습니다.\r\n 이동의 즐거움을 재 로그인 후 이용 해 주세요.'}
    //     setChatData(chatParams,payload)
    // }
    
}

const getChatData = async (data) =>{
    const url = `${properties.botController}/api/v1/bot/chat/getChatData`
    const options = {method:'POST',url,data}
    const response = await chatUtil.axios(options)
    if(response.data.data.length > 0){
        for(const data of response.data.data){
            await setChatData(data)
        }
    }
}

const setChatData = async (data,payload) =>{
    $('.chat-faq-list').remove()
    $('.history-list').remove()
    if(data.type == 'gpt'){
        await makeDom.gptChat(data)
    }else if(data.type == 'chat'){    
        if(data.isoperator){
            await makeDom.operatorChat(data)
        }else if(data.type == 'system'){
            await makeDom.operatorChat(data)
        }else{
            await makeDom.customerChat(data)
        }
    }else if(data.type == 'system'){
        await makeDom.operatorChat(data)
    }else if(data.type == 'image' || data.type == 'file'){
        if(!data.isoperator ){
            await makeDom.customerChat(data)
        }else{
            await makeDom.operatorChat(data)
        }
    }else if(data.type == 'chatbot' ){
        await  makeDom.botChat(data,payload)
    }else if(data.type === 'block' && data.isoperator == 0){
        await makeDom.customerChat(data)
    }else if(data.type == 'template'){
        await makeDom.operatorChat(data)
    }
}






