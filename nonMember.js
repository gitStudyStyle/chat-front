let siteCode;
let properties={};

/**
 * 비회원 챗봇 시작점
 * 개인정보 수집 동의 후 이력 저장
 */
$(document).ready(async function() {
    setProperties();
    setPublicData();
    
    $('#agreePolicy').change((e) => {
        const checked = e.target.checked;
        console.info(`checked: ${checked}`);
        $('.btn').attr('disabled', !checked);
    });

    $('.form-field').on('input', function() {
        clearFieldError(this);
    })

     $('input[name="agreePolicy"]').on('change', function() {
        const formField = $('.form-field');
        formField.each(function() {
            clearFieldError(this);
        });

        const agreed = $('input[name="agreePolicy"]:checked').val() === 'Y';
        if(!agreed) {
            const form = document.getElementById('contactForm');
            form.reset()
        }
        $('#regist').prop('disabled', !agreed);
    });
    $('#contactForm').submit(async (e)=>{
        e.preventDefault();
        const form = document.getElementById('contactForm');

        

        const custName  = form.name.value.trim()||'';
        const email = form.email.value.trim()||'';
        let phone = form.phone.value.trim()||'';

        if (custName.length < 2) {
            showMessage('이름을 올바르게 입력해주세요.', form.name);
            form.name.focus();
            return;
        }else{
            $(form.name).siblings('.field-error').remove();
        }

        const phoneRe = /^\d{2,3}[- ]?\d{3,4}[- ]?\d{4}$/;
        if (!phoneRe.test(phone)) {
            showMessage('유효한 전화번호를 입력해주세요.', form.phone);
            form.phone.focus();
            return;
        }else{
            $(form.phone).siblings('.field-error').remove();
        }

        phone = phone.replace(/[- ]/g, '');
        $('.field-error').remove();
        // 이력저장 API 호출
        let projInfo = sessionStore.get('projInfo')
        let options = {
            method: 'POST',
            url: `${properties['botController']}/api/v1/bot/chat/setPolicy`,
            data :{name:custName,email,phone:phone,mallId:projInfo.mallId,flag:'Y',projCd:projInfo.projCd}
                
        }
        const response = await chatUtil.axios(options)
        if(response.data.code == 'OK'){
            let _customerId = (response.data.data.data.customerId && response.data.data.data.customerId !== '') ? response.data.data.data.customerId : self.crypto.randomUUID().substring(0,16)
            let _name = custName
            let _email = email
            let _mobile = response.data.data.data.phone 
            const customerInfo = {name:_name,email:_email,mobile:_mobile,customerId:_customerId}
            if(response.data.data.data.custId && response.data.data.data.custId !== ''){
                let _custId = response.data.data.data.custId
                customerInfo.custId = _custId
            }

            sessionStore.set('customerInfo',customerInfo)
            showMessage('등록이 완료되었습니다. 감사합니다.');
            form.reset();
            moveIndex();
        }
    })
});

/**
 * Location 이동(챗봇 메인페이지)
 */
function moveIndex(){
    const url = new URL(window.location.href);
    if (url.pathname.startsWith('/info')) {
        url.pathname = url.pathname.replace(/^\/info\/?/, '/');
    }
    setTimeout(() => {
        location.replace(url.origin)
    },500)
}

/**
 * Required Field Message Show
 * 필수값 체크하여 에러 메시지 노출한다
 * @param {*} message 
 * @param {*} element 
 */
function showMessage(message,element) {
    $(element).siblings('.field-error').remove();
    const errorEl = $('<div class="field-error"></div>')
        .text(message)
        .css({
            color: 'red',
            fontSize: '12px',
            marginTop: '4px'
        });

    $(element).after(errorEl);
}

/**
 * API 호출하기 위해서 config.json 에서 정보등록한다
 */
function setProperties(){
    $.getJSON(`/config.json`,async function(data){
        $.each(data,function(key,value){
            properties[`${key}`] = value
        })
    }).fail(function(jqxhr,textStatus,error){
        console.error(`[ERROR] config Fail.. ${error}`)
    })
}

/**
 * 에러 메시지 제거
 * @param {*} elment 
 */
function clearFieldError(elment) {
    $(elment).siblings('.field-error').remove();
}


/**
 * url query string으로 전달된 정보 디코딩하여 sessionStorage에 저장한다(프로젝트,채널 정보, 몰 정보 등등)
 */
async function setPublicData(){
    const url = window.location.href
    let str = url.split('?')[1]
    if(str.includes('%')){
        str = decodeURIComponent(str)
    }
    const infoText = atob(str)
    const infoArr = infoText.split('&')
    let obj = {}
    for(const info of infoArr){
        const arr = info.split('=')
        obj[`${arr[0]}`] = arr[1]
    }
    sessionStorage.setItem('projInfo',JSON.stringify(obj))

}