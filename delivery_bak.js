let sendData
$(document).ready(async function (){
    const cookeiData = await chatUtil.getCookie('deliveryInfo')
    if(cookeiData && cookeiData.data.data.data.invoiceNo){
        sendData = cookeiData
        makeDom(sendData)
    }
    window.addEventListener('message', (event)=>{
        sendData = event.data.data    
        makeDom(sendData)
    })

});
const makeDom = async (obj) =>{
    const delivery_tracking = $('.delivery-tracking')
    const data = obj.data.data.data
    console.log(`makeDom data =>`,data);
    let infoHtml = `
    <div class="delivery-info">
      <h2>배송조회</h2>
      <p class="invoice-num">송장번호 ${data.invoiceNo||''}(${data.logisticsName||''})</p>
    </div>`
    let stepHtml = `<ul class="step">`
    const stepArr = ['발송준비','상품이동','도착예정']
    if(!data.isUseGoodsFlow || data.isUseGoodsFlow === 'false' ){
        stepArr.push('배송완료')
    }else{
        stepArr.push('배달완료')
    }
    for(const step of stepArr){
        if(!data.isUseGoodsFlow || data.isUseGoodsFlow === 'false' ){
            stepHtml += (step == data.lastDlvStatName) ? `<li class="on">${step}</li>` : `<li>${step}</li>`
        }else{
            stepHtml += (step == data.lastDlvStatType) ? `<li class="on">${step}</li>` : `<li>${step}</li>`
        }
    }
    stepHtml += '</ul>'

    let locationHtml = `<ul class="location">`
    let lastStateNm = (!data.isUseGoodsFlow || data.isUseGoodsFlow === 'false') ? data.lastDlvStatName : data.lastDlvStatType
    for(const detail of data.details){
        let liClass = (detail.dlvStatName == lastStateNm) ? 'complete on' : ''
        console.log(`liClass`,liClass);
        locationHtml += ` <li class='${liClass}'>
                            <div>
                                <p class="date">${detail.procDateTime}</p>
                                <p class="location-name">${detail.fromBranName}(${detail.empName})</p>
                            </div>
                            <p class="state">${detail.dlvStatName}</p>
                        </li>`
    }
    locationHtml += `</ul>`
    const html = infoHtml+stepHtml+locationHtml
    
    delivery_tracking[0].innerHTML=html

}



const setLocalInfo = async (name,obj) =>{
    let data = {}
    data = await getCookie(name)||{}
    if(name == 'roomInfo'){
        data.alive = (obj.alive && obj.alive != '') ? obj.alive : data.alive||''
        data.channelid = (obj.channelid && obj.channelid != '') ? obj.channelid :data.channelid||''
        data.id = (obj.id && obj.id != '') ? obj.id : data.id||''
        data.lastchatuser = (obj.lastchatuser && obj.lastchatuser) ? obj.lastchatuser:data.lastchatuser||''
        data.projCd = (obj.projCd && obj.projCd != '') ? obj.projCd : data.projCd||''
        data.roomid = (obj.roomid && obj.roomid != '') ? obj.roomid : data.roomid||''
        data.state = (obj.state && obj.state != '') ? obj.state :data.state||''
        roomInfo = {...roomInfo,...data}
    }else if(name == 'customerInfo'){
        for(const [key,value] of Object.entries(obj)){
            if(key !== 'chats' && key !== 'cahttypeNm'){
                data[`${key}`] = value
            }
        }
        customerInfo = {...customerInfo,...data}
    }
    await chatUtil.setCookie(name,data)
    return data
}


const  getCookie = async (name) =>{
    let _name = `${name}=`
    let cookies = document.cookie.split(';')
    for(let i = 0 ; i < cookies.length ; i++){
        let cookie = cookies[i]
        while(cookie.charAt(0) === ' '){
            cookie = cookie.substring(1,cookie.length)
        }
        if(cookie.indexOf(_name) === 0){
            let jsonString = cookie.substring(_name.length,cookie.length)
            return JSON.parse(jsonString)
        }
    }
    return null
}

const setCookie = async (name,data,second) => {
    let expires = ''
    if(second){
        let date = new Date();
        date.setTime(date.getTime() + (second * 1000));
        expires = `; expires=${date.toUTCString()}`
    }
    
    let _data = (typeof data === 'string') ? data : JSON.stringify(data)
    document.cookie = `${name}=${_data}${expires};`
}







