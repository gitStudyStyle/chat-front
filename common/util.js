class ChatUtil {
    async chatDateFormat (date){
        let data = {
            date:'',
            time:'',
            timeFlag:false
        }
        date.setTime(date.getTime() + date.getTimezoneOffset() * 60 * 1000 + (9) * 60 * 60 * 1000);
        const week = ['일요일','월요일','화요일','수요일','목요일','금요일','토요일']
        const y = `${date.getFullYear()}년`
        const m = (date.getMonth()+1 < 10) ? `0${date.getMonth()+1}월` : `${date.getMonth()+1}월`
        const d = (date.getDate()+1 < 10) ? `0${date.getDate()}일` : `${date.getDate()}일`
        data.date = `${y} ${m} ${d} ${week[date.getDay()]}`

        let hour = date.getHours()
        let minute = date.getMinutes()
        let ampm = hour >= 12 ? '오후' : '오전'
        hour = (hour == 0) ? hour : (hour > 12) ? hour -= 12 : hour
        minute = (minute < 10) ? `0${minute}` : minute
        data.time = `${ampm} ${hour}:${minute}`
        

        return data
    }

    chatSendInfo(items){
        const _item = {
            GB:channelInfo.CHATGB||'CHATBOT',
            roomid : roomInfo.roomid,
            NAME : customerInfo.id,
            PROJ_CD :roomInfo.projCd,
            CHANNEL_ID : roomInfo.channelid,
            NAME:customerInfo.customerId,
            ASISSOCKETID:roomInfo.asisSocketId||''
        }
        items = $.extend(items,_item)
        return items
    }


    setCommonParams(item){
        let data = {
            projCd:channelInfo.projCd,
            userkey:customerInfo.customerId||'',
            customerId:customerInfo.customerId||'',
            mobile:customerInfo.mobile||'',
            userNm:customerInfo.name||'',
            channelid:channelInfo.channelid,
            senderKey:'',
            chattype:'02',
            chatGb:'GPT',
            pubId: `${item.topic}_${new Date().getTime()}`,
            mallId:channelInfo.mallId,
            callGb:channelInfo.callGb,
            isoperator:(item.isoperator && item.isoperator !== '') ? item.isoperator : false,
            custId:customerInfo.custId
        }

        return {...data,...item}
    }



    /**
     * email url 검증
     * @param {*} text 
     * @returns Array 
     */
    async separateText(text) {
        var items = [];
        var emailRegex = /([a-zA-Z0-9._-]+)@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,4})/g;
        // var urlRegex = /\b(https?:\/\/\S+)/g;
        var urlRegex = /\b(https?:\/\/[^\s\)\<]+)(?=\s|\)|$)/g;;
        var remainingText = text;
        remainingText = remainingText.replaceAll("\r\n", ' <br>');
        remainingText = remainingText.replaceAll("\n\n", ' <br><br>');
        remainingText = remainingText.replaceAll("\n", ' <br>');
        remainingText = remainingText.replaceAll("\n\t", ' <br>');
        // remainingText = remainingText.replaceAll("\u0020/", "&nbsp;");
        remainingText = remainingText.replace(/\s(?=\/)/g, "&nbsp;");

        var emailMatches = remainingText.match(emailRegex);
        var urlMatches = remainingText.match(urlRegex);

        var allMatches = [].concat(emailMatches || [], urlMatches || []);
        allMatches.sort((a, b) => remainingText.indexOf(a) - remainingText.indexOf(b));

        var currentIndex = 0;

        for (var match of allMatches) {
            var index = remainingText.indexOf(match, currentIndex);
            var precedingText = remainingText.substring(currentIndex, index);
            if (precedingText) {
                items.push({ type: 'text', content: precedingText });
            }

            if (emailMatches && emailMatches.includes(match)) {
                items.push({ type: 'email', content: match });
            } else {
                items.push({ type: 'url', content: match });
            }

            currentIndex = index + match.length;
        }

        var remainingText = remainingText.substring(currentIndex);
        if (remainingText) {
            items.push({ type: 'text', content: remainingText });
        }

        return items;
    }

    
    axios(options){
        let resData = {}
        return new Promise((resolve,reject)=>{
            axios({...options})
            .then((data)=>{
                resData.data = data.data
                resData.code = 'OK'
                return resolve(resData)
            })
            .catch((err)=>{
                resData.code = 'NG'
                resData.data = err
                return reject(resData)
            })
    
        })
    }

    async setCookie(name,data,second){
        let expires = ''
        if(second){
            let date = new Date();
            date.setTime(date.getTime() + (second * 1000));
            expires = `; expires=${date.toUTCString()}`
        }
        let _data = (typeof data === 'string') ? data : JSON.stringify(data)
        document.cookie = `${name}=${_data}${expires}; path=/`
    }
    

    async deleteCookie(name){
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
        if(name == 'roomInfo'){
            roomInfo = {}
        }
    }
    async getCookie(name){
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

    openWindowpop(url){
        window.open(url,`pop_${roomInfo.id}`)
        return false
    }

    async filedownload(fileId,fileNm){
        const url = `${properties.apiUrl}/chat/file/download?fileId=${fileId}`
        const options = {url,method:'GET',data:{}}
        const response = await this.axios(options)
        if(response.code != 'OK'){
            alert('파일다운로드에 실패 했습니다.')
            return
        }
        const blob = new Blob([response])
        const _url = window.URL.createObjectURL(blob)
        const a = await makeDom.element({tag:'a'})
        a.href = _url
        a.download = fileNm
        a.click()
        window.URL.revokeObjectURL(_url)
    }

    async setInitHistory(){
        await this.setConfigJSON()

        setTimeout(async () => {
            const locationArr = window.location.pathname.split('/')
            const roomid = locationArr[locationArr.length - 1]
            const _data = {gb:'01',projCd:'KOLON',channelId:'',mallId:'',roomid,hisSeq:roomid,chattype:'02',userId:''}
            const url = `${properties.apiUrl}/api/v1/chat/getChatData`
            const options = {method:'POST',url,data:_data}
            const response =  await chatUtil.axios(options)
            if(response.data.data.length > 0){
                for(const data of response.data.data){
                    await setChatData(data)
                }
            }
        }, 500);
        
    }

    // async employeeText(){
    //     const query =  new URLSearchParams(window.location.search.substring(1))
    //     const payload = query.get('payload')
    //     const site_id = query.get('site_id')
    //     const deviceType = query.get('deviceType')
    //     const data = {payload}

    //     const options = {url:`http://172.20.181.5:22332/api/v1/bot/chat/checkPayload`,data,method:'POST'}
    //     const response = await chatUtil.axios(options)
    //     if(response.data.data.employee){
    //         let param =  window.location.search.split('&')[0]
    //         let _param = param.split('?')[1]
    //         window.location.href = `https://devkolonchat.metahub.co.kr?${_param}&payload=${payload}&site_id=${site_id}&deviceType=${deviceType}`
    //     }else{
    //         const url = window.location.href
    //         let str = url.split('?')[1]
    //         this.setInitData(str)
    //     }
    // }

    async nonMemberInit(){
        const projInfo = await sessionStore.get('projInfo')
        await this.setLocalInfo('channelInfo',projInfo)
        channelInfo.projCd = projInfo.projCd || ''
        channelInfo.channelid = projInfo.channelid
        channelInfo.mallId = projInfo.mallId
        channelInfo.callGb = projInfo.callGb
        await this.setInitData()
    }

    async memberInit(str){
        const obj = {}
        let strArr = str.split('&')
        let base64Str = strArr[0]
        if (base64Str.includes('%')) {
            base64Str = decodeURIComponent(base64Str);
        }

        const infoText =  atob(base64Str)
        const infoArr = infoText.split('&')
        for(const info of infoArr){
            const arr = info.split('=')
            obj[`${arr[0]}`] = arr[1]
        }
        channelInfo.channelid = obj.channelid
        channelInfo.projCd = obj.projCd
        
        await this.setInitData()
    }

    /**
     * Worker 생성 및 config.json 핸들링
     */
    async setInitData(){
        await this.setConfigJSON()
        mqttWorker = new Worker('/common/mqtt-worker.js')
        mqttWorker.onmessage = function(event){
            const {action} = event.data
            if(action == 'event' || action == 'callback'){
                mqttService.onmessage(event)
            }else if (action === 'reconnect'){
                $('.progress').show()
                const subTopic = 'reconnect'
                mqttService.reconnect({subTopic})
            }else if (action === 'checkconnect'){
                const {data} = event.data
                mqttService.checkconnectService(data)
            }
        }
        document.addEventListener('visibilitychange', function() {
            if(document.visibilityState === 'visible'){
                mqttService.checkconnect()
            }
        });
    }
    
    /**
     * 속성정보 global 변수화
     */
    async setConfigJSON(){        
        $.getJSON(`/config.json`,async function(data){
            $.each(data,function(key,value){
                properties[`${key}`] = value
            })
            mqttWorker.postMessage({action:'properties',data:properties})
            mqttService.requestLogin()
            // const publisherObj = $('#publisher')
            // publisherObj[0].textContent = `${properties.publisher[channelInfo.mallId]} 채팅상담`
        }).fail(function(jqxhr,textStatus,error){
            console.error(`[ERROR] config Fail.. ${error}`)
        })
    }


    /**
     * 모바일 여부 체크
     * @returns 
     */
    checkMobile(){
        return (navigator.userAgent.match(/Android|iPhone|BlackBerry|IEMobile|Kindle|NetFront|Silk-Accelerated|(hpw|web)OS|Fennec|Minimo|Opera M(obi|ini)|Blazer|Dolfin|Dolphin|Skyfire|Zune/))  ? true:false
    }

    
    /**
     * OS 체크
     * @returns 
     */
    checkOS(){
        let os = ''
        const userAgent = navigator.userAgent.toLowerCase()
        if (/iphone|ipod|ipad/.test(userAgent)) {
            os = 'ios'
        } else if (/android/.test(userAgent)) {
            os = 'aos';
        } 

        return os
    }


    /**
     * 정규식 체크 확장성 대비해서 type 만들어놓음
     * @param {*} type 
     * @param {*} data 
     * @returns 
     */
    regExpChk(type,data){
        let rtnData,regExp;
        if(type == 'comma'){
            regExp = /\B(?=(\d{3})+(?!\d))/g
            rtnData =  data.toString().replace(regExp,',')
        }
        return rtnData
        
    }


    /**
     * 공통정보 세션 저장
     * @param {*} name 
     * @param {*} obj 
     * @returns 
     */
    async setLocalInfo(name,obj){
        let data = {}
        data = await sessionStore.get(name) || {}
        if(name == 'roomInfo'){
            data.alive = (obj.alive && obj.alive != '') ? obj.alive : data.alive||''
            data.channelid = (obj.channelid && obj.channelid != '') ? obj.channelid :data.channelid||''
            data.id = (obj.id && obj.id != '') ? obj.id : data.id||''
            data.lastchatuser = (obj.lastchatuser && obj.lastchatuser) ? obj.lastchatuser:data.lastchatuser||''
            data.projCd = (obj.projCd && obj.projCd != '') ? obj.projCd : data.projCd||''
            data.roomid = (obj.roomid && obj.roomid != '') ? obj.roomid : data.roomid||''
            data.state = (obj.state && obj.state != '') ? obj.state :data.state||''
            data.intent = (obj.intent && obj.intent != '') ? obj.intent : data.intent||''
            roomInfo = {...roomInfo,...data}
        }else{
            for(const [key,value] of Object.entries(obj)){
                if(key !== 'chats' && key !== 'cahttypeNm'){
                    data[`${key}`] = value
                }
            }
            if(name === 'customerInfo'){
                customerInfo = {...customerInfo,...data}
            }else if(name === 'channelInfo'){
                channelInfo = {...channelInfo,...data}
            }
        }
        await sessionStore.set(name,data)
        return data
    }

    /**
     * input element 핸들링
     */
    checkChatInput(){
        let mode = roomInfo.mode
        let data = {type:'disabled',obj:$('#input-chat-text'),data:true}
        if(mode != 'GPT'){
            data.data = false
        }
        this.elementControl(data)
    }
    

    /**
     * 미사용 인증블럭
     * @param {*} mode 
     * @returns 
     */
    async findCertBlock(mode){
        if(mode != 'chat'){
            const blockArr = properties.certBlock||[]
            const filter = blockArr.filter((obj)=>{return obj.mode == mode})
            return filter[0].blockId
        }
    }


    /**
     * 화면 요소 핸들링 함수
     * @param {*} array 
     */
     async elementControl(array){
        for(const obj of array){
            if(obj.value == 'show'){
                $(`${obj.prefix}${obj.objNm}`).show()
            }else if(obj.value == 'hide'){
                $(`${obj.prefix}${obj.objNm}`).hide()
            }else if(obj.value == 'disabled'){
                $(`${obj.prefix}${obj.objNm}`).attr('disabled',true)
            }else if(obj.value == 'enabled'){
                $(`${obj.prefix}${obj.objNm}`).attr('disabled',false)
            }
        }
    }
    
    /**
     * 배송 테스트용 함수
     */
    async deliveryTest(){
        const topic = `delivery`
        const subTopic = `${topic}_587225223316`
        await _mqtt.subscribe(subTopic)
        const path = properties.deliveryPath
        const params = await chatUtil.setCommonParams({invoiceNo:"587225223316",logisticsCode:"24",topic,subTopic,path})
        await _mqtt.publish(topic,params)
    }

    
    /**
     * 채팅 읽음 처리
     */
    async chatRead(){
        const topic = 'chatRead'
        const subTopic = `read1_${roomInfo.roomid}`
        const objArr = $('.notReadOperatorChat')
        const ids = []
        if(objArr && objArr.length > 0){
            for(const obj of objArr){
                const idArr = obj.id.split('_')
                ids.push(idArr[1])
                $(obj).removeClass('notReadOperatorChat').addClass('readOperatorChat')
            }
            setTimeout( async() => {
                const params = await chatUtil.setCommonParams({topic,subTopic,ids,roomid:roomInfo.roomid})
                mqttService.sendMessage({action:'publish',topic,data:params})
            }, 300);
        }
    }


    /**
     * 채팅창 종료 처리
     */
    async chatClose(){
        isReload = false
        await this.deleteCookie('roomInfo')
        await this.deleteCookie('customerInfo')
        await this.deleteCookie('channelInfo')
        await sessionStore.remove('projInfo')
        await sessionStore.remove('customerInfo')

        const object  = [
            {prefix:'#',objNm:'send-chat',value:'disabled'},
            {prefix:'#',objNm:'input-chat-text',value:'disabled'},
            {prefix:'#',objNm:'send-chat',value:'disabled'},
            {prefix:'.',objNm:'chat-end',value:'hide'},
            {prefix:'.',objNm:'call-operator',value:'hide'},
            {prefix:'.',objNm:'pop',value:'hide'},
            {prefix:'.',objNm:'pop-dim',value:'hide'},
            {prefix:'.',objNm:'satisfaction',value:'hide'},

        ]
        await this.elementControl(object)
        mqttService.sendMessage({action:'disconnect'})
        
        window.open('', '_self', '');
        window.close();
    }

    /**
     * 숫자형 식 포맷 함수
     * @param {*} format 
     * @param {*} data 
     * @returns 
     */
    async numberFormat(format,data){
        let _data;
        if(format === 'comma' && !isNaN(data)){
            _data = Number(data).toLocaleString('en-US');
        }
        return _data
    }


    /**
     * 클립보드에 텍스트 복사
     * @param {*} e 
     * @param {*} targetClass 
     */
    async copyClipboard(e,targetClass){
        const otherObj = $('.copyBtn')
        otherObj.each(function() {
            let imgObj = $(this).find('.copyBtnImg')[0]; 
            imgObj.src = 'assets/images/ico_copy.svg'; 
        });
        const contentObj = e.target.closest(`.${targetClass}`)
        const text = contentObj.textContent
        e.target.src = `assets/images/ico_copy-on.svg`
        navigator.clipboard.writeText(text).then(()=>{
            console.log(`답변이 복사되었습니다.`)
        })
        .catch(error =>{
            console.error(`답변 복사를 실패 하였습니다 사유:`,error)
        })
    }

}

const chatUtil = new ChatUtil()