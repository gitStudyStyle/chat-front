class MakeDom {
    /**
     * 채팅 헤더 영역 렌더링
     * @param {*} data 
     */
    async header(data){
        let parent = {tag:'header',className:'header'}
        const child = [{tag:'h1',children:[{teg:'span',textContent:`${data.name}  `},{tag:'strong',textContent:` 실시간채팅`}]}]
        parent = await this.element(parent,child)
        await this.makeContent([parent],$('.chat-wrap'))
        parent.scrollIntoView({behavior:'smooth'})
    }

    /**
     * 채팅 데이터 날짜 포맷 만들기
     * @param {*} date 
     * @returns 
     */
    async chatDate(date){
        let html = {
            date : ``,
            time : '',
            timeFlag:false
        }
        let chatDateTime = await chatUtil.chatDateFormat(date)
        
        if(!Boolean(chatInfo.date) || chatInfo.date != chatDateTime.date){
            chatInfo.date = chatDateTime.date
            html.date = chatDateTime.date
        }
        html.time = chatDateTime.time
        html.timeFlag = (html.time == chatInfo.time) ? true : false
        chatInfo.time = html.time
        return html;
    } 

    /**
     * 상담사 읽음 처리
     */
    async unreadCheck(){
        //상담사 읽음처리 이벤트 고객사에서 제외 요청
        // const button = $('#activeChatBtn')
        // if(!chatActive &&chatInfo.unreadCnt > 0 ){
        //     const countElement = await this.element({tag:'i',textContent:chatInfo.unreadCnt})
        //     await this.makeContent([countElement],button)
        // }else{
        //     const hasIcon = button.find('i').length > 0
        //     if(hasIcon){
        //         button.find('i').remove();
        //     }
        // }
    }  

    /**
     * 고객이 GPT 질의 시 Loading 처리
     * @param {*} flag 
     * @param {*} msg 
     */
    async loading(flag,msg){
        $('#input-chat-text').attr('disabled',flag)
        if(flag){
            parent = {tag:'div',className:'loading'}
            const child = [{tag:'spna',className:'loader'},{tag:'p',textContent:msg}]
            parent = await this.element(parent,child)
            await this.makeContent([parent])
            parent.scrollIntoView({behavior:'smooth'})
        }else{
            $('.loading').remove()
        }
    }


    /**
     * 시스템 채팅 그리기
     * @param {*} chat 
     */
    async systemChat(chat){
        const chatNoti = await this.element({tag:'p',className:'chat-noti',id:`${chat.type}_${chat.id}`,textContent:chat.data})
        await this.makeContent([chatNoti])
        setTimeout(() => {
            chatNoti.scrollIntoView({behavior:'smooth'})
        }, 500);
    }

    /**
     * 고객채팅 그리기
     * @param {*} chat 
     */
    async customerChat(chat){
        let now;
        if(chat.createdAt && chat.createdAt != '') {
            let createdAt = chat.createdAt
            let _format = `${createdAt.substr(0,4)}-${createdAt.substr(4,2)}-${createdAt.substr(6,2)} ${createdAt.substr(8,2)}:${createdAt.substr(10,2)}:${createdAt.substr(12,2)}`
            now = new Date(_format)
        } else{
            now = new Date() 
        } 
        const timeObj = await chatUtil.chatDateFormat(now)
        let chatCutomBox = await this.element({tag:'div',className:'chat-custom-box'})
        // let chatReadClass = (!chat.readYn || chat.readYn == 'N') ? 'notRead' : 'read'
        // let chatReadText = (!chat.readYn || chat.readYn == 'N') ? '안읽음' : '읽음'
        // let ichild = [{tag:'span',className:chatReadClass,id:`readChk_${chat.id}`,textContent:chatReadText},{tag:'span',className:'chattime',textContent:timeObj.time}]
        let ichild = [{tag:'span',className:'chattime',textContent:timeObj.time}]
        let i = await this.element({tag:'i'},ichild)


        let spanInfo = {tag:'span',id:`${chat.type}_${chat.id}`}
        let span
        // let span = await this.element({tag:'span',id:`${chat.type}_${chat.id}`})
        // let i = await this.element({tag:'i',textContent:timeObj.time})
        // let span = await this.element({tag:'span',id:`chat_${chat.id}`})
        const chatcustomChild = []
        if(chatInfo.lastChatUser == 'customer' && chatInfo.lastChatTime == timeObj.time){
            const obj = $('.chat-custom-box:last')
            obj.find('.chattime').remove()
        }

        let textContent=''
        if(chat.type == 'chat' || chat.type == 'block' || chat.type == 'system'){
            const contentArr = await chatUtil.separateText(chat.dataBlock)
            for(const content of contentArr){
                if(content.type == 'url'){
                    textContent += `<a style="color:white !important; text-decoration:underline !important; word-break: break-all;" href="javascript:chatUtil.openWindowpop('${content.content}');">${content.content}</a>`
                }else if(content.type == 'email'){
                    textContent += `<a style="color:white !important; text-decoration:underline !important;" href="mailto:${content.content}">${content.content}</a>`
                }else{
                    textContent += content.content
                }

            }
        }else if(chat.type == 'image' || chat.type =='file'){
            spanInfo.className = 'img-box'
            delete spanInfo.id
            let imageSrc
            if(chat.data === '/images/del_img.png'){
                imageSrc = `/assets/images/del_img.png`
            }else{
                imageSrc = `${properties.botController}/api/v1/bot/chat/filePreview/${chat.data}`
            }
            textContent = `<img class="chat-image" id="${chat.type}_${chat.id}" src=${imageSrc} alt="">`
        }
        span = await this.element(spanInfo)
        await $(span).html(textContent)
        chatCutomBox = await this.makeContent([i,span],$(chatCutomBox)[0])
        await this.makeContent([chatCutomBox])
        $('.chat-image').click((e)=>{
            const data = {gb:'open',src:e.target.src}
            imageModal(data)
        })
        setTimeout(() => {
            chatCutomBox.scrollIntoView({behavior:'smooth'})
        }, 500);
        chatInfo.lastChatTime = timeObj.time
        chatInfo.lastChatUser = 'customer'
        if(!operatorFlag && !clickConsent){
            clickConsent = false
            const now = new Date() 
            const timeObj = await chatUtil.chatDateFormat(now)
            await this.gptAnswerLoading(timeObj)
        }
    }

    /**
     * tag 요소 병합
     * @param {*} elementArr 
     * @param {*} parent 
     * @returns 
     */
    async makeContent(elementArr,parent){
        parent = (parent != undefined)  ? parent : $('.chat-content')
        for(const element of elementArr){
            parent.append(element)
        }
        var menuPosition = $('.chat-input').height();
        $('.chat-content').css({ 'min-height': 'calc(100% - ' + menuPosition +'px'});
        return parent
    }

    
    /**
     * GPT 답변 그리기
     * @param {*} chat 
     */
    async gptChat(chat){ 
        let now
        if(chat.createdAt && chat.createdAt != '') {
            let createdAt = chat.createdAt
            let _format = `${createdAt.substr(0,4)}-${createdAt.substr(4,2)}-${createdAt.substr(6,2)} ${createdAt.substr(8,2)}:${createdAt.substr(10,2)}:${createdAt.substr(12,2)}`
            now = new Date(_format)
        } else{
            now = new Date() 
        }
        productList = []
        await chatUtil.setLocalInfo('roomInfo',{intent:chat.intentCd})
        const timeObj = await chatUtil.chatDateFormat(now)
        let parent = await this.element({tag:'div',className:'chat-chatbot'})
        let iconParent = {tag:'p',className:'chatbot-icon'}
        let iconChild = [{tag:'i',textContent:'챗봇아이콘'},{tag:'span',textContent:'이동의 즐거움'}]
        let child = await this.element(iconParent,iconChild)
        parent = await this.makeContent([child],parent)
        let chatParent = await this.element({tag:'div',className:'chat-chatbot-box'})
        let timeTag = await this.element({tag:'i',textContent:timeObj.time})
        
        if(chatInfo.chatUser == 'operator' && chatInfo.lastChatTime == timeObj.time){
            const beforObj = $('.chat-chatbot-box:last')
            beforObj.find('i').remove()
        }

        let textContent = ''

        let contentArr = await chatUtil.separateText(chat.data)
        for(const content of contentArr){
            if(content.type == 'url'){
                textContent += `<a style="word-break: break-all;" href="javascript:chatUtil.openWindowpop('${content.content}');">${content.content}</a>`
            }else if(content.type == 'email'){
                textContent += `<a href="mailto:${content.content}">${content.content}</a>`
            }else{
                textContent += content.content
            }
        }
        let readClass = (!chat.readYn || chat.readYn === 'N') ? 'text notReadOperatorChat' : 'text readOperatorChat'
        // let contentTag = await this.element({tag:'div',id:`${chat.type}_${chat.id}`,className:readClass})
        let contentTag = await this.element({tag:'span',id:`${chat.type}_${chat.id}`,className:readClass})
        // await $(contentTag).html(chat.data)
        let chatbotapidata = (chat.chatbotapidata && chat.chatbotapidata != '') ? JSON.parse(chat.chatbotapidata) : []        
        if(chat.intentCd === '110' || chat.intentCd === '111'){
            textContent = await this.oloData(chat.intentCd,textContent,chatbotapidata)
        }else if (chat.intentCd === '112'){
            textContent = await this.gradeData(textContent,chatbotapidata)
        }
        let likeIcon = `assets/images/ico-like-m.svg`
        let hateIcon = `assets/images/ico-hate-m.svg`
        if(chat.likeYn === 'Y'){
            likeIcon = `assets/images/ico-like-m-on.svg`
        }else if(chat.likeYn === 'N'){
            hateIcon = `assets/images/ico-hate-m-on.svg`
        }
        textContent += `<span class="btn-wrap">
		  <button class="copyBtn">
			<img class="copyBtnImg" src="assets/images/ico_copy.svg" alt="복사">
		  </button>
		  <span>
			<button class="like inactive" id="${chat.id}">
			  <img src="${likeIcon}" alt="좋아요">
			</button>
			<button class="hate inactive" id="${chat.id}">
			  <img src="${hateIcon}" alt="싫어요">
			</button>
		  </span>
		</span>`
        await $(contentTag).html(textContent)

        
        let _child = [timeTag,contentTag]
        chatParent = await this.makeContent(_child,$(chatParent)[0])
        parent = await this.makeContent([chatParent],parent)
        await this.makeContent([parent])
        parent.scrollIntoView({behavior:'smooth'})
        if(chatbotapidata && chatbotapidata.length > 0 && chat.intentCd !== '110' && chat.intentCd !== '111' && chat.intentCd !== '112') {
            if(chat.intentCd === '109'){
                receiptList = chatbotapidata
                await this.repairList(chat,receiptList)
            }else{
                productList = chatbotapidata
                await this.orderList(chat,productList)
            }
        }
        // $('.like , .hate').on('click', (e) => {
        //     likeHateHandle(e)
        // })

        $('.like, .hate').off('click').on('click', (e) => {
            likeHateHandle(e);
        });
        $('.copyBtn').on('click',async (e)=>{
            await chatUtil.copyClipboard(e,'text')
        })
        
        


        let chatbotData = {}
        chatbotData = (chat.chatbotdata && chat.chatbotdata != '') ? JSON.parse(chat.chatbotdata): null
        if(chatbotData && chatbotData.length > 0){
            await this.buttonBox(chatbotData,false)
        }

        let suggestion = (chat.chatbotcontents && chat.chatbotcontents !== '' ) ?  JSON.parse(chat.chatbotcontents) : []
        if(suggestion && suggestion.length > 0){
            const flag = (chat.type === 'system') ? true:false
            await this.suggestionBtn(suggestion,flag)
        }
        
        setTimeout(() => {
            parent.scrollIntoView({behavior:'smooth'})
        }, 700);
        chatInfo.lastChatUser = 'operator'
        chatInfo.lastChatTime = timeObj.time

        

        const isFocus = $('#input-chat-text').is(':focus')
        if(isFocus){
            await chatUtil.chatRead()
        }



    }

    /**
     * 시작 인삿말 그리기
     */
    async initData(chat){
        let now
        if(chat.createdAt && chat.createdAt != '') {
            let createdAt = chat.createdAt
            let _format = `${createdAt.substr(0,4)}-${createdAt.substr(4,2)}-${createdAt.substr(6,2)} ${createdAt.substr(8,2)}:${createdAt.substr(10,2)}:${createdAt.substr(12,2)}`
            now = new Date(_format)
        } else{
            now = new Date() 
        } 
        

        const timeObj = await chatUtil.chatDateFormat(now)
        let parent = await this.element({tag:'div',className:'chat-chatbot'})
        let iconParent = {tag:'p',className:'chatbot-icon'}
        let iconChild = [{tag:'i',textContent:'챗봇아이콘'},{tag:'span',textContent:'이동의 즐거움'}]
        let child = await this.element(iconParent,iconChild)
        parent = await this.makeContent([child],parent)
        let chatParent = await this.element({tag:'div',className:'chat-chatbot-box'})
        let timeTag = await this.element({tag:'i',textContent:timeObj.time})
        
        if(chatInfo.chatUser == 'operator' && chatInfo.lastChatTime == timeObj.time){
            const beforObj = $('.chat-chatbot-box:last')
            beforObj.find('i').remove()
        }
        let textContent = '<em>'
        let contentArr = await chatUtil.separateText(chat.data)
        for(const content of contentArr){
            if(content.type == 'url'){
                textContent += `<a href="javascript:chatUtil.openWindowpop('${content.content}');">${content.content}</a>`
            }else if(content.type == 'email'){
                textContent += `<a href="mailto:${content.content}">${content.content}</a>`
            }else{
                textContent += content.content
            }
            textContent += '</em>'
        }
        let readClass = (!chat.readYn || chat.readYn === 'N') ? 'text notReadOperatorChat' : 'text readOperatorChat'
        // textContent += `<br><br>- 한 문장으로 간결하게 질문해 주세요.<br>- 목적이 분명해야 더 정확한 답변을 받을 수 있어요.`
        let textSpan = await this.element({tag:'span',className:readClass,id:`${chat.type}_${chat.id}`})
        await $(textSpan).html(textContent)
        // let textSpan = await this.element({tag:'span',className:readClass,textContent},[{tag:'em',textContent:addText}])
        // let infoSpan = await this.element({tag:'span',className:'info'})
        // let infoText = `📌<em>아래 주제들을 답변할 수 있어요.</em><br><br>- 주문, 배송, 교환, 반품 신청 및 조회<br>- 수선접수 조회, OLO 포인트 /  마일리지 조회<br>- 이동의 즐거움 이용약관, 제품 세탁 및 관리법, FAQ, OLO 멤버십 혜택`
        // await $(infoSpan).html(infoText)
        let span = await this.element({tag:'span',className:'text'})
        // span = await this.makeContent([textSpan,infoSpan],span)
        span = await this.makeContent([textSpan],span)
        const likebtn = await this.likeHateBtn(false)
        span = await this.makeContent([likebtn],span)
        chatParent = await this.makeContent([timeTag,span],chatParent)
        parent = await this.makeContent([chatParent],parent)
        await this.makeContent([parent])
        $('.copyBtn').on('click',async (e)=>{
            await chatUtil.copyClipboard(e,'text')
        })
        setTimeout(() => {
            parent.scrollIntoView({behavior:'smooth'})
        }, 700);
        chatInfo.lastChatUser = 'operator'
        chatInfo.lastChatTime = timeObj.time

        const isFocus = $('#input-chat-text').is(':focus')
        if(isFocus){
            await chatUtil.chatRead()
        }
        let suggestion = (chat.chatbotcontents && chat.chatbotcontents !== '') ?  JSON.parse(chat.chatbotcontents) : []

        if(suggestion && suggestion.length > 0){
            await this.suggestionBtn(suggestion,false)
        }

    

    }

    /**
     * 코오롱 시나리오 봇 버전에 사용되던 함수 현재 미사용
     * @param {*} obj 
     */
    async textBox(obj){
        let chatChatbot = await this.element({tag:'div',className:`chat-chatbot`})
        const chatbotIconChild = [{tag:'i',textContent:'챗봇아이콘'},{tag:'span',textContent:'이동의 즐거움'}]
        const chatbotIcon = await this.element({tag:'p',className:'chatbot-icon'},chatbotIconChild)
        const time = (obj.time && obj.time != '') ? obj.time : ''
        let text = ''
        const textArr = await chatUtil.separateText(obj.text)
        for(const _text of textArr){
            if(_text.type == 'url'){
                text += `<a href="javascript:chatUtil.openWindowpop('${_text.content}');">${_text.content}</a>`
            }else if(_text.type == 'email'){
                text += `<a href="mailto:${_text.content}">${_text.content}</a>`
            }else{
                text += _text.content
            }
        }
        let span = await this.element({tag:'div',id:obj.id})
        await $(span).html(text)
        const i = await this.element({tag:'i',textContent:time})
        let chatChatbotbox = await this.element({tag:'div',className:`chat-chatbot-box`})
        chatChatbotbox = await this.makeContent([i,span],chatChatbotbox)
        chatChatbot = await this.makeContent([chatbotIcon,chatChatbotbox],chatChatbot)
        await this.makeContent([chatChatbot])
        chatChatbot.scrollIntoView({behavior:'smooth'})
    }

    /**
     * 코오롱 시나리오 봇 버전에 사용되던 함수 현재 미사용
     * @param {*} obj 
     * @param {*} numberFlag 
     */
    async buttonBox(obj,numberFlag){
        let chatFaqList = await this.element({tag:`div`,className:`chat-faq-list`}) 
        let faqList = await this.element({tag:'ul',className:`faq-list`})
        const faqListChild = []
        if(obj.length > 0 ){
            let idx = 1
            for(const data of obj){
                let textContent = data.title
                let datalink = data.url
               
                let endFlag = (data.endFlag) ? true:false
                // let textContent = (numberFlag) ? `${idx}.${data.name}` : data.name                
                // textContent = (data.type == 'L') ? data.name  : textContent
                const button = [{tag:'button',type:'button',className:`chatbot-button`,textContent,datalink,endFlag}]
                const li = await this.element({tag:'li'},button)
                faqListChild.push(li)
                idx++;
            }
        }
        faqList = await this.makeContent(faqListChild,faqList)
        chatFaqList = await this.makeContent([faqList],chatFaqList)
        await this.makeContent([chatFaqList])
        chatFaqList.scrollIntoView({behavior:'smooth'})
        $('.chatbot-button').on('click',function(e){
            // let link = e.target.classList[1]
            // link = link.split('|')[1]
            let link = e.target.datalink
            let message = e.target.textContent
            let chatbotapidata = {link}
            let endFlag = e.target.endFlag 
            chatUtil.openWindowpop(link)
            let messageParams = {
                type:'chat-link',
                message,
                chatbotapidata:JSON.stringify(chatbotapidata)
            }
            if(!endFlag){
                botService.sendMessage(messageParams)
            }
        })
    }

    /**
     * 코오롱 시나리오 봇 버전에 사용되던 함수 현재 미사용
     * @param {*} obj 
     * @param {*} timeObj 
     */
    async commonChatbotBox(obj,timeObj){
        
        let newChat = await this.element({tag:'div',className:'new-chat'})
        let chatFaqList = await this.element({tag:'div',className:`chat-faq-list`})
        let faqList = await this.element({tag:`ul`,className:`faq-list`})
        const faqListChild=[]
        for(const data of obj){
            const button = [{tag:'button',type:'button',className:`common-chatbot-button`,id:`${data.text}|${data.type}|${data.name}|${data.id}`,textContent:data.name}]
            const li = await this.element({tag:'li'},button)
            faqListChild.push(li)
        }
        faqList = await this.makeContent(faqListChild,faqList)
        chatFaqList = await this.makeContent([faqList],chatFaqList)
        // const chatTime = await this.element({tag:'span',textContent:timeObj.time})
        newChat = await this.makeContent([chatFaqList],newChat)
        await this.makeContent([newChat])
        newChat.scrollIntoView({behavior:'smooth'})
        $('.common-chatbot-button').on('click',function(e){
            sendChatbot(e)
        })
    }
    /**
     * 시나리오 봇 그리기 함수 현재 미사용
     * @param {*} chat 
     * @param {*} payload 
     */
    async botChat(chat,payload){
        currentChatbotBlock = {...chat,...payload}
        statusArr = (currentChatbotBlock.description && currentChatbotBlock.description !== '') ? currentChatbotBlock.description : statusArr
        apiBlock = (payload && payload.apiBlocakArr) ? payload.apiBlocakArr:apiBlock
        let now;
        if(chat.createdAt && chat.createdAt != '') {
            let createdAt = chat.createdAt
            let _format = `${createdAt.substr(0,4)}-${createdAt.substr(4,2)}-${createdAt.substr(6,2)} ${createdAt.substr(8,2)}:${createdAt.substr(10,2)}:${createdAt.substr(12,2)}`
            now = new Date(_format)
        } else{
            now = new Date() 
        } 
        const timeObj = await chatUtil.chatDateFormat(now)
        let _text = chat.chatbotcontents
        _text = (payload && payload.apiData && payload.apiData.length > 0) ? _text.replaceAll('{customerNm}',payload.apiData[0].customerName) : _text.replaceAll('{customerNm}',"")
        const textObj = {id:`${chat.type}_${chat.id}`,text:_text,...timeObj}
        await this.textBox(textObj)
        if(payload && payload.apiData && payload.apiData.length > 0){
            await this.orderList(chat,payload.apiData)
            // if(payload.apiType){
            // }
        }
        const chatbotData = (chat.chatbotdata && chat.chatbotdata != '') ? JSON.parse(chat.chatbotdata) : null
        let btnNumberFlag = (payload && payload.apiType) ? false : true
        if(chatbotData && chatbotData.length > 0) {
            await this.buttonBox(chatbotData,btnNumberFlag)
        }
        if(chat.commonBlock && chat.commonBlock.chatbotdata != ''){
            const commonBlock = JSON.parse(chat.commonBlock.chatbotdata)
            await this.commonChatbotBox(commonBlock,timeObj)
        }
    }

    async repairList(chat,apiData){
        let historyList = await this.element({tag:'div',className:'history-list'})
        let swiperWrapper = await this.element({tag:'div',className:'swiper-wrapper'})
        let swiperWrapperChild = []        
        for(const data of apiData){
            let receiptDate = `${data.mendWritngYm.substring(0,4)}${data.mendWritngYm.substring(4,6)}`
            let swiperSlide = await this.element({tag:'div',className:'swiper-slide'})
            const title = await this.element({tag:'div',className:'title'},[{tag:'p',className:'order-status',textContent:data.mendRtngdStateNm},{tag:'p',className:'date',textContent:`${receiptDate}-${data.mendNo}`}])
            let imgUrl = (data.prdImgPath.startsWith('http://')) ? `https://${data.prdImgPath.slice(7)}` : data.prdImgPath
            const imgSrc = (data.sizCd === 'YYY') ? `${properties.botController}/api/v1/bot/chat/repairImg` : imgUrl
            let imgDiv = await this.element({tag:'div',className:'img'},[{tag:'img',src:imgSrc}])
            let repairDetail = await this.element({tag:'ul',className:'repair-detail'},[
                {tag:'li',textContent:'옵션:',children:[{tag:'span',textContent:data.sizCd}]},
                {tag:'li',textContent:'접수매장:',children:[{tag:'span',textContent:data.shopSnm}]},
                {tag:'li',textContent:'요청사항:',children:[{tag:'span',textContent:data.jdgmntGbNm}]}
            ])
            let brand = await this.element({tag:'p',className:'brand',textContent:data.mendBrndNm})
            let productName = await this.element({tag:'p',className:'product-name',textContent:data.styleColorNm})
            let detailDivTag = await this.element({tag:'div'})
            let mendNo = await this.element({tag:'input',className:'mendNo',type:'hidden',value:data.mendNo})
            let mendBrcdNo = await this.element({tag:'input',className:'mendBrcdNo',type:'hidden',value:data.mendBrcdNo})
            detailDivTag  = await this.makeContent([brand,productName,repairDetail,mendNo,mendBrcdNo],detailDivTag)
            let item = await this.element({tag:'div', className:'item'})            
            item = await this.makeContent([imgDiv,detailDivTag],item)
            swiperSlide = await this.makeContent([title,item],swiperSlide)
            swiperWrapperChild.push(swiperSlide)
           
        }

        let listClass = `list_${chat.id}`
        swiperWrapper = await this.makeContent(swiperWrapperChild,swiperWrapper)
        let swiperList = (apiData.length > 1) ? await this.element({tag:'div',className:`swiper ${listClass}`}) :await this.element({tag:'div',className:`swiper single ${listClass}`})
        swiperList = await this.makeContent([swiperWrapper],swiperList)
        let nextClass = `next-${chat.id}`
        let prevClass = `prev-${chat.id}`
        const swiperButtonNext = await this.element({tag:'div',className:`swiper-button-next ${nextClass}`})
        const swiperButtonPrev = await this.element({tag:'div',className:`swiper-button-prev ${prevClass}`})
        
        let orderList = await this.element({tag:'div',className:'order-list'})
        orderList = await this.makeContent([swiperList,swiperButtonNext,swiperButtonPrev],orderList)
        const timestamp = new Date().getTime()
        const button = await this.element({tag:'div',className:'btn-wrap repairselsect-btn'},[{tag:'button',className:'repairSelectItem',textContent:'선택'}])

        historyList = await this.makeContent([orderList,button],historyList)
        await this.makeContent([historyList])
        historyList.scrollIntoView({behavior:'smooth'})
        let swiper = new Swiper(`.${listClass}`, {
            navigation: {
              nextEl: `.${nextClass}`,
              prevEl: `.${prevClass}`,
            },
          });

        $('.repairSelectItem').on('click', async function(e) {
            const historyList = $(this).closest('.history-list');
            const activeSlide = historyList.find('.swiper-slide-active');
            if (activeSlide.length) {
                let mendNoObj = activeSlide.find('.mendNo')
                let mendNo = mendNoObj[0].value
                let mendBrcdObj = activeSlide.find('.mendBrcdNo')
                let mendBrcdNo = mendBrcdObj[0].value
                if(mendNo){
                    let selectBlock = {mendNo,mendBrcdNo}
                    selectOrderItem(selectBlock)
                }
            } else {
            }
        })

    }
    /**
     * 코오롱 고객 기본정보 그리기 함수(코오롱 사용)
     * @param {*} text 
     * @returns 
     */
    async introData(text){
        let _text = '<br>고객님의 정보는 다음과 같아요<br><br>'
        let _temp = [
            {label:'OLO 멤버십 등급',value:'GOLD'},
            {label:'OLO 클럽 등급',value:'뮤즈'},
            {label:'OLO 포인트',value:'100,000'},
            {label:'OLO 마일리지',value:'30,000'}
        ]
        let table = await this.element({tag:'table',className:`table`})
        let tbody = await this.element({tag:'tbody'})
        let dataArr = []
        for(let i = 0 ; i < _temp.length ; i++){
            let _data =_temp[i]
            let tdataArr = [{tag:'td',textContent:_data.label},{tag:'td',textContent:_data.value}]
            const tr = await this.element({tag:'tr'},tdataArr)
            dataArr.push(tr)
        }
        tbody = await this.makeContent(dataArr,tbody)
        table = await this.makeContent([tbody],table)
        _text += table.outerHTML
        _text = text.replace('#{introData}',_text)
        // _text += '<br>고객님이 주문하신 내역은 다음과 같아요<br>'
        return _text
    }

    /**
     * 코오롱 멤버십 데이터 그리기
     * @param {*} intent 
     * @param {*} text 
     * @param {*} data 
     * @returns 
     */
    async oloData (intent,text,data){
        let format ='comma'
        let _text = ''
        let table,tbody,dataArr=[],tableDiv
        if(data.length === 0){
            _text = text
        }else{
            if(intent === '110'){
                //임시로 만듬
                text = text.replace('#{apiData}','#{apiData} <br><br>#{apiData2}')
                let dpRest=0,dpUse=0,dpTotal=0
                let rdRest=0,rdUse=0,rdTotal=0
                if(data.pointData&& data.pointData.length > 0 ){
                    for(let i = 0 ; i < data.pointData.length ; i++){
                        let _data = data.pointData[i]
                        if(_data.pointType === 'ROAD_STORE'){
                            rdRest += _data.restPoint
                            rdUse += _data.usePoint
                            rdTotal += _data.totalPoint
                        }else{
                            dpRest += _data.restPoint
                            dpUse += _data.usePoint
                            dpTotal += _data.totalPoint
                        }
                    }
                }
                let pointArr = [
                    {label:'백화점 포인트',rest:dpRest,use:dpUse,total:dpTotal},
                    {label:'대리점 포인트',rest:rdRest,use:rdUse,total:rdTotal}
                ]
                if(pointArr.length >0){
                    let thArr = [
                        {tag:'th','style_text-align':'center',textContent:'구분'},
                        // {tag:'th','style_text-align':'center',textContent:'총 적립포인트'},
                        // {tag:'th','style_text-align':'center',textContent:'사용 포인트'},
                        {tag:'th','style_text-align':'center',textContent:'잔여 포인트'}
                    ]
                    table = await this.element({tag:'table',className:'table'},[{tag:'thead',children:thArr}])
                    tbody = await this.element({tag:'tbody'})
                    for(let i = 0 ; i < pointArr.length ; i++){
                        let _data = pointArr[i]
                        let tdataArr = [
                            {tag:'td',textContent:_data.label},
                            // {tag:'td','style_text-align':'right',textContent:await chatUtil.numberFormat(format,_data.total)},
                            // {tag:'td','style_text-align':'right',textContent:await chatUtil.numberFormat(format,_data.use)},
                            {tag:'td','style_text-align':'right',textContent:await chatUtil.numberFormat(format,_data.rest)}
                        ]
                        const tr = await this.element({tag:'tr'},tdataArr)
                        dataArr.push(tr)
                    }
                    tbody = await this.makeContent(dataArr,tbody)
                    table = await this.makeContent([tbody],table)
                    tableDiv = await this.element({tag:'div',className:'tableDiv'})
                    tableDiv = await this.makeContent([table],tableDiv)
                }
                _text = text.replace('#{apiData}',tableDiv.outerHTML)
                let expiredComment
                if(data.expiredData && data.expiredData.length > 0){
                    expiredComment = `${data.expiredData[0].reason}의 사유로 
                                      ${data.expiredData[0].expiredDate.split('-')[0]}년 ${data.expiredData[0].expiredDate.split('-')[1]}월 ${data.expiredData[0].expiredDate.split('-')[2]}일에 
                                      ${await chatUtil.numberFormat(format,data.expiredData[0].points)} 포인트가 소멸 될 예정 입니다.`
                                      _text = _text.replace('#{apiData2}',expiredComment)
                }else{
                    _text = _text.replace('#{apiData2}','')
                }
            }else{
                if(data.length > 0 ){
                    let thArr = [
                        {tag:'th','style_text-align':'center',textContent:'사이트'},
                        {tag:'th','style_text-align':'center',textContent:'마일리지'},
                        {tag:'th','style_text-align':'center',textContent:'소멸예정'}
                    ]
                    
                    table = await this.element({tag:'table',className:`table`},[{tag:'thead',children:thArr}])
                    tbody = await this.element({tag:'tbody'})
                    
                    // let dataArr = []
                    for(let i = 0 ; i < data.length ; i++){
                        let _data = data[i]
                        let tdataArr = [
                            {tag:'td',textContent:_data.siteName},
                            {tag:'td','style_text-align':'right',textContent:await chatUtil.numberFormat(format,_data.mileage)},
                            {tag:'td','style_text-align':'right',textContent:await chatUtil.numberFormat(format,_data.expiredMileage)}
                        ]
                        const tr = await this.element({tag:'tr'},tdataArr)
                        dataArr.push(tr)
                    }
                    tbody = await this.makeContent(dataArr,tbody)
                    table = await this.makeContent([tbody],table)
                    tableDiv = await this.element({tag:'div',className:'tableDiv'})
                    tableDiv = await this.makeContent([table],tableDiv)
                }
                _text = text.replace('#{apiData}',tableDiv.outerHTML)
            }
        }
        
        return _text
       
    }

    /**
     * 코오롱 주문내역 그리기
     */
    async orderList(chat,apiData){
        let swiperClass = ''
        let historyList = await this.element({tag:'div',className:'history-list'})
        let swiperWrapper = await this.element({tag:'div',className:'swiper-wrapper'})
        let swiperWrapperChild = []
        customerInfo.customerNm = apiData[0].customerName||''
        swiperClass = (apiData.length === 1) ? 'single' : ''
        for(const data of apiData){
            const entries = data.entry
            let orderDate = new Date(data.orderDate).toLocaleDateString('ko-KR')
            let ordDateArr = orderDate.split('.')
            orderDate = `${ordDateArr[0]}년 ${ordDateArr[1]}월 ${ordDateArr[2]}일`
            swiperClass = (swiperClass === 'single' &&  entries.length === 1) ? 'single' : swiperClass
            for(const entry of entries){
                // if(state.indexOf(entry.status) > 0){
                    let swiperSlide = await this.element({tag:'div',className:'swiper-slide'})
                    // const title = await this.element({tag:'div',className:'title'},[{tag:'p',className:'order-status',textContent:entry.status},{tag:'p',className:'date',textContent:orderDate}])
                    const title = await this.element({tag:'div',className:'title'},[{tag:'p',className:'order-status',textContent:entry.status},{tag:'p',className:'product-num',textContent:entry.productId}])
                    let img = await this.element({tag:'div',className:'img'},[{tag:'img',src:entry.productImg,alt:''}])
                    const colorQtyTag = [{tag:'span',textContent:entry.color_kr},{tag:'span',textContent:`${entry.quantity}개`}]
                    
                    let infoArr = [
                        {tag:'p',className:'brand',textContent:entry.brandName},
                        {tag:'p',className:'product-name',textContent:entry.productName},
                        {tag:'p',className:'order-detail',children:colorQtyTag},
                        // {tag:'p',className:'order-num',textContent:`주문번호 ${data.orderNo}`},
                        // {tag:'p',className:'order-detail',textContent:`${entry.color_kr},${entry.size}`},
                        // {tag:'p',className:'quantity',textContent:`수량 ${entry.quantity}`},
                        {tag:'p',className:'price',textContent:`${await chatUtil.regExpChk('comma',entry.basePrice)}원`},
                        // {tag:'p',className:'discount-price',textContent:`${await chatUtil.regExpChk('comma',entry.realPrice)}원`},
                        {tag:'input',type:'hidden',className:'trackingNo',value:`${entry.trackingNo||''}`},
                        {tag:'input',type:'hidden',className:'deliveryVenderCode',value:`${entry.deliveryVenderCode||''}`},
                        {tag:'input',type:'hidden',className:'deliveryVenderName',value:`${entry.deliveryVenderName||''}`},
                        {tag:'input',type:'hidden',className:'paymentNo',value:`${entry.paymentNo||''}`},
                        {tag:'input',type:'hidden',className:'entryPk',value:`${entry.entryPk||''}`},
                        {tag:'input',type:'hidden',className:'entryNum',value:`${entry.entryNum||''}`},
                        {tag:'input',type:'hidden',className:'dlvStatType',value:`${entry.dlvStatType||''}`},
                        {tag:'input',type:'hidden',className:'imgSrc',value:`${entry.productImg||''}`},
                        {tag:'input',type:'hidden',className:'order-num',value:data.orderNo}
                    ]
                    let div = await this.element({tag:'div',className:'item-detail'},infoArr)
                    let item = await this.element({tag:'div',className:'item'})
                    
                    item = await this.makeContent([img,div],item)
                    swiperSlide = await this.makeContent([title,item],swiperSlide)
                    swiperWrapperChild.push(swiperSlide)
                // }
            }
        }
        
        
        let listClass = `list_${chat.id}`
        swiperWrapper = await this.makeContent(swiperWrapperChild,swiperWrapper)
        let swiperList = (swiperClass === 'single') ? await this.element({tag:'div',className:`swiper list ${listClass} ${swiperClass}`}) : await this.element({tag:'div',className:`swiper list ${listClass}`})
        swiperList = await this.makeContent([swiperWrapper],swiperList)
        let nextClass = `next-${chat.id}`
        let prevClass = `prev-${chat.id}`
        const swiperButtonNext = await this.element({tag:'div',className:`swiper-button-next ${nextClass}`})
        const swiperButtonPrev = await this.element({tag:'div',className:`swiper-button-prev ${prevClass}`})
        
        let orderList = await this.element({tag:'div',className:'order-list'})
        orderList = await this.makeContent([swiperList,swiperButtonNext,swiperButtonPrev],orderList)
        const timestamp = new Date().getTime()
        const buttonDiv = await this.element({tag:'div',className:'btn-wrap orderselect-btn'},[{tag:'button',className:'orderSelectItem',id:`orderSelectItem_${timestamp}`,textContent:'선택'}])
        // const button = await this.element({tag:'button',className:'orderSelectItem',id:`orderSelectItem_${timestamp}`,textContent:'선택'})
        // historyList = await this.makeContent([orderList,button],historyList)
        historyList = await this.makeContent([orderList,buttonDiv],historyList)
        await this.makeContent([historyList])
        historyList.scrollIntoView({behavior:'smooth'})
        let swiper = new Swiper(`.${listClass}`, {
            navigation: {
              nextEl: `.${nextClass}`,
              prevEl: `.${prevClass}`,
            },
          });

          $('.orderSelectItem').on('click', async function(e) {
            // 클릭한 요소의 부모 요소를 기준으로 .swiper-slide-active 찾기
            const historyList = $(this).closest('.history-list');
            const obj = historyList.find('.swiper-slide-active');
            if (obj.length) {
                const status = obj.find('.order-status').text()
                const price = obj.find('.discount-price').text()
                const productNm = obj.find('.product-name').text()
                const customerNm = customerInfo.customerNm
                const invoiceNo = obj.find('.trackingNo').val()||''
                const deliveryVenderCode = obj.find('.deliveryVenderCode').val()||''
                const paymentNo = obj.find('.paymentNo').val()
                const deliveryCompany = obj.find('.deliveryVenderName').val()||''
                const entryPk = obj.find('.entryPk').val()
                const orderNo = obj.find('.order-num').val()
                // const orderNo = obj.find('.order-num').text().replaceAll('주문번호 ',"")
                const dlvStatType = obj.find('.dlvStatType').val()
                const isUseGoodsFlow = (!dlvStatType || dlvStatType === '') ? 'false' : 'true'
    
                let selectBlock = {};
                selectBlock.replaceMap = {
                    status,
                    price,
                    customerNm,
                    invoiceNo,
                    deliveryVenderCode,
                    orderNo,
                    paymentNo,
                    deliveryCompany,
                    entryPk,
                    isUseGoodsFlow,
                    productNm
                };
    
                selectedInfo = selectBlock.replaceMap;
    
                if (selectBlock) {
                    selectOrderItem(selectedInfo);
                }
            } else {
                console.warn('No .swiper-slide-active found');
            }
        });

    }

    /**
     * 모달 핸들링 함수
     * @param {*} data 
     */
    async modalHandle(data){
        $('.pop').remove()
        let div = await this.element({tag:'div',className:'pop'})
        let btnArr = []
        for(const button of data.buttons){
            let btn = {tag:'button',className:`pop-btn ${button.class}`,textContent:button.textContent}
            btnArr.push(btn)
        }
        const btnWrap = await this.element({tag:'div',className:'btn-wrap'},btnArr)
        // const p = await this.element({tag:'p',className:'text',textContent:data.textContent})
        const p = await this.element({tag:'p',className:'text'})
        p.innerText = data.textContent
        div = await this.makeContent([p,btnWrap],div)
        await this.makeContent([div],$('.chat-wrap')[0])
        const eleObj = [
            {prefix:'.',objNm:'pop',value:'show'},
            {prefix:'.',objNm:'pop-dim',value:'show'}
        ]
        await chatUtil.elementControl(eleObj)
        $('.pop-btn').on('click', function(e){
            const actionClass = e.target.classList[e.target.classList.length-1]
            modalBtnClick(actionClass)
        });
    }

    /**
     * GPT 답변 로딩 함수
     * @param {*} timeObj 
     */
    async gptAnswerLoading(timeObj){
        const object = [{prefix:'#',objNm:'send-chat',value:'disabled'}]
        await chatUtil.elementControl(object)
        let chat_chatbot = await this.element({tag:'div',className:'chat-chatbot loading-view'},[{tag:'p',className:'chatbot-icon',children:[{tag:'i',textContent:'챗봇아이콘'},{tag:'span',textContent:'이동의 즐거움'}]}])
        let chatbot_box = await this.element({tag:'div',className:'chat-chatbot-box'},[{tag:'i',className:'loading-time',textContent:timeObj.time}])
        const loading_dots = await this.element({tag:'div',className:'loading-dots'},[{tag:'div',className:'dot'},{tag:'div',className:'dot'},{tag:'div',className:'dot'}])
        let span = await this.element({tag:'span'},)
        span = await this.makeContent([loading_dots],span)
        chatbot_box = await this.makeContent([span],chatbot_box)
        chat_chatbot = await this.makeContent([chatbot_box],chat_chatbot)
        await this.makeContent([chat_chatbot])
        $('#input-chat-text').prop('placeholder','답변 생성 중 입니다.')
        const obj = [{prefix:'#',objNm:'input-chat-text',value:'disabled'},{prefix:'#',objNm:'send-chat',value:'disabled'},{prefix:'.',objNm:'call-operator',value:'disabled'}]
        await chatUtil.elementControl(obj)
        
    }

    /**
     * 추천질문 그리기
     * @param {*} data 
     * @param {*} flag 
     */
    async suggestionBtn(data,flag){
        let buttonArr = []
        for(const content of data){
            if(flag){
                buttonArr.push({tag:'button',className:'suggestion actions',textContent:content})
            }else{
                buttonArr.push({tag:'button',className:'suggestion',textContent:content})
            }
        }
        const div = await this.element({tag:'div',className:'intro-btn'},buttonArr)
        await this.makeContent([div])
        $('.suggestion').on('click',async (e)=>{
            const object = [{prefix:'#',objNm:'input-chat-text',value:'enabled'},]
            await chatUtil.elementControl(object)
             const target = e.target;
             const text = e.target.textContent
             if($(target).hasClass('actions')){
                clickConsent = true
                let params = {
                    type:'chat',
                    roomid:roomInfo.id,
                    message:text
                }
                params = await chatUtil.setCommonParams(params)
                await botService.sendMessage(params)                
                if(text.indexOf('상담시작') > -1){
                    operatorCall()
                }
             }else{
                 if(!suggestionFlag){
                     suggestionFlag = true 
                     
                     if(text === '카드 모바일' || text === '택시' || text === '한페이카드')   {
                        if(text === '택시'){
                            channelInfo.mallId = 'taxi'
                            channelInfo.callGb = 'taxi' 
                        }else if(text === '한페이카드'){
                            channelInfo.mallId = 'card'
                            channelInfo.callGb = 'pay'
                        }
                        await chatUtil.setLocalInfo('channelInfo',channelInfo)
                        getSuggestionFlag = true

                     }                 
                     customerSendChat(text)
                 }
             }
        })
    }
    
    /**
     * 좋아요 싫어요 버튼 만들기
     * @param {*} likeFlag 
     * @returns 
     */
    async likeHateBtn(likeFlag){
        let buttonSpan = await this.element({tag:'span',className:'btn-wrap'},[{tag:'button',className:'copyBtn',children:[{tag:'img',className:'copyBtnImg', src:'assets/images/ico_copy.svg',alt:'복사'}]}])
        if(likeFlag){
            let detailBtnSpan = await this.element({tag:'span'},[
                {tag:'button',children:[{tag:'img',className:'inactive',src:'assets/images/ico-like-m.svg',alt:'좋아요'}]},
                {tag:'button',children:[{tag:'img',className:'inactive',src:'assets/images/ico-hate-m.svg',alt:'싫어요'}]}
            ])
            buttonSpan = await this.makeContent([detailBtnSpan],buttonSpan)
        }
        return buttonSpan
    }

    /**
     * 등급 데이터 그리기 함수(코오롱 사용)
     * @param {*} text 
     * @param {*} data 
     * @returns 
     */
    async gradeData(text,data){
        let _text = ``
        let table = await this.element({tag:'table',className:`table`})
        let tbody = await this.element({tag:'tbody'})
        let dataArr = []
        for(let i = 0 ; i < data.length ; i++){
            let _data = data[i]
            let tdataArr = [{tag:'td',textContent:_data.label},{tag:'td','style_text-align':'center',textContent:_data.value}]
            const tr = await this.element({tag:'tr'},tdataArr)
            dataArr.push(tr)
        }   
        tbody = await this.makeContent(dataArr,tbody)
        table = await this.makeContent([tbody],table)
        _text += table.outerHTML
        _text = text.replace('#{apiData}',_text)
        return _text
    }

    /**
     * 상담사 채팅내용 그리기
     * @param {*} chat 
     */
    async operatorChat(chat){
        let now
        if(chat.createdAt && chat.createdAt != '') {
            let createdAt = chat.createdAt
            let _format = `${createdAt.substr(0,4)}-${createdAt.substr(4,2)}-${createdAt.substr(6,2)} ${createdAt.substr(8,2)}:${createdAt.substr(10,2)}:${createdAt.substr(12,2)}`
            now = new Date(_format)
        } else{
            now = new Date() 
        } 
        


        const timeObj = await chatUtil.chatDateFormat(now)
        let parent = await this.element({tag:'div',className:'chat-chatbot'})
        let iconParent = {tag:'p',className:'chatbot-icon'}
        let iconChild = [{tag:'i',textContent:'챗봇아이콘'},{tag:'span',textContent:'이동의 즐거움'}]
        let child = await this.element(iconParent,iconChild)
        parent = await this.makeContent([child],parent)
        let chatParent = await this.element({tag:'div',className:'chat-chatbot-box'})
        let timeTag = await this.element({tag:'i',textContent:timeObj.time})
        
        if(chatInfo.chatUser == 'operator' && chatInfo.lastChatTime == timeObj.time){
            const beforObj = $('.chat-chatbot-box:last')
            beforObj.find('i').remove()
        }
        let textContent = ''
        if(chat.type == 'chat' || chat.type == 'system' || chat.type == 'block'|| chat.type == 'GPT'){
            let contentArr = await chatUtil.separateText(chat.data)
            for(const content of contentArr){
                if(content.type == 'url'){
                    textContent += `<a style="word-break: break-all;" href="javascript:chatUtil.openWindowpop('${content.content}');">${content.content}</a>`
                }else if(content.type == 'email'){
                    textContent += `<a href="mailto:${content.content}">${content.content}</a>`
                }else{
                    textContent += content.content
                }
            }
            let readClass = (!chat.readYn || chat.readYn === 'N') ? 'text notReadOperatorChat' : 'text readOperatorChat'
            let contentTag = await this.element({tag:'span',id:`${chat.type}_${chat.id}`,className:readClass})


            if(textContent.indexOf('#{introData}')){
                textContent = await this.introData(textContent)
            }




            await $(contentTag).html(textContent)
            let child = [timeTag,contentTag]
            chatParent = await this.makeContent(child,$(chatParent)[0])
            parent = await this.makeContent([chatParent],parent)
            await this.makeContent([parent])
            parent.scrollIntoView({behavior:'smooth'})
        }else if(chat.type == 'image' || chat.type == 'file'){
            let readClass = (!chat.readYn || chat.readYn === 'N') ? 'notReadOperatorChat' : 'readOperatorChat'
            let imgSrc = `${properties.botController}/api/v1/bot/chat/filePreview/${chat.data}`
            let img = {tag:'img',id:`${chat.type}_${chat.id}`,src:imgSrc,alt:'',className:`mt-5 ${readClass} chat-image`}
            let contentTag = await this.element({className:'img-box', tag:'span'},[img])
            await this.makeContent([contentTag])
            let child = [timeTag,contentTag]
            chatParent = await this.makeContent(child,$(chatParent)[0])
            parent = await this.makeContent([chatParent],parent)
            await this.makeContent([parent])
            $('.chat-image').click((e)=>{
                const data = {gb:'open',src:e.target.src}
                imageModal(data)
            })
            
        }else if(chat.type == 'template'){
            let contentTag = await this.element({tag:'span',id:`${chat.type}_${chat.id}`})
            let textContent = chat.chatbotcontents
            const textContentArr = await chatUtil.separateText(textContent)
            textContent = ''
            for(const content of textContentArr){
                if(content.type == 'url'){
                    textContent += `<a href="javascript:chatUtil.openWindowpop('${content.content}');">${content.content}</a>`
                }else if(content.type == 'email'){
                    textContent += `<a href="mailto:${content.content}">${content.content}</a>`
                }else{
                    textContent += content.content
                }
            }
            let span = `<span class="title mb-5"></span>${textContent}<img class="mt-5" id="${chat.type}_${chat.id}" src="${properties.icsUrl}/api/v2/file/preview/${chat.filename}" alt="">`
            await $(contentTag).html(span)
            let child = [timeTag,contentTag]
            chatParent = await this.makeContent(child,$(chatParent)[0])
            parent = await this.makeContent([chatParent],parent)
            await this.makeContent([parent])
            const isFocus = $('#input-chat-text').is(':focus')
            
        }
        
        setTimeout(() => {
            parent.scrollIntoView({behavior:'smooth'})
        }, 700);
        chatInfo.lastChatUser = 'operator'
        chatInfo.lastChatTime = timeObj.time

        const isFocus = $('#input-chat-text').is(':focus')
        if(isFocus){
            await chatUtil.chatRead()
        }

    }

    /**
     * html 요소 생성 함수
     * @param {*} parent 
     * @param {*} children 
     * @returns 
     */
    async element (parent,children){
        let element = document.createElement(parent.tag)        
        let childElement = {};
        for(const [key,value] of Object.entries(parent)){
            if(key != 'tag'){
                if(key.startsWith('style_')){
                    let _prop = key.slice(6).replace(/_([a-z])/g, g => g[1].toUpperCase())
                    element.style[`${_prop}`] = value
                }else{
                    element[`${key}`] = value
                }
            }
        }
        if(children && children.length > 0){
            for(const child of children){
                childElement = document.createElement(child.tag)
                for(const [key,value] of Object.entries(child)){
                    if(key != 'tag' && key != 'children'){
                        if(key.startsWith('style_')){
                            let _prop = key.slice(6).replace(/_([a-z])/g, g => g[1].toUpperCase())
                            childElement.style[`${_prop}`] = value
                        }else{
                            childElement[`${key}`] = value
                        }
                    }
                }
                if(child.children && child.children.length > 0){
                    for(const _child of child.children){
                        let childChildElement = document.createElement(_child.tag)
                        for(const [key,value] of Object.entries(_child)){
                            if(key !== 'tag'){
                                if(key.startsWith('style_')){
                                    let _prop = key.slice(6).replace(/_([a-z])/g, g => g[1].toUpperCase())
                                    childChildElement.style[`${_prop}`] = value
                                }else{
                                    childChildElement[`${key}`] = value
                                }
                            }
                            // if(key != 'tag'){
                            //     childChildElement[`${key}`] = value
                            // }
                        }
                        childElement.appendChild(childChildElement)
                    }

                }
                element.appendChild(childElement)
            }
        }
        return element
    }
}


const makeDom = new MakeDom()