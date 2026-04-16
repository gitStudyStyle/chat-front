let sendData
let iosFlag
$(document).ready(async function (){
    const urlParams = new URLSearchParams(window.location.search)
    let valueObj = urlParams.get('q')
    valueObj  = window.atob(valueObj)
    const params =   await JSON.parse(valueObj)
    const data = _.cloneDeep(params)
    delete data.url
    const options = {
        url : params.url,
        data: params,
        method:'POST'
    }
    const response = await chatUtil.axios(options)
    if(response.code == 'OK'){
        makeDom(response.data.data)
    }else{
        
    }
    
});
const makeDom = async (obj) =>{
    const userAgent = navigator.userAgent || navigator.vendor || window.opera
    iosFlag = /iPad|iPhone|iPod/.test(userAgent) && !window.MSStream;

    const delivery_tracking = $('.delivery-tracking')
    const data = obj.data.data.data
    const backBtnDisp = (iosFlag) ? "block" : "none"
    let infoHtml = `
    <div class="delivery-info">
      <div>
        <button class="back-btn" style="display:${backBtnDisp}">
          <span></span>
          <span></span>
        </button>
        <h2>배송조회</h2>
        <button class="back">닫기</button>
      </div>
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

    $('.back-btn').click((e)=>{
        history.back()
    })
}










