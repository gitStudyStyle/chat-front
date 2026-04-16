class BotService{
    async checkIntent(data){
        const options = {
            method:'POST',
            data,
            url : `${properties.botController}/api/v1/bot/chat/sendMessage`
        }
        const response = await chatUtil.axios(options)
        return response
    }

    async sendMessage(params){
        params.isoperator = (params.isoperator && params.isoperator !== '') ?   params.isoperator:false
        params.tpye = (params.type && params.type !== '') ? params.type : 'GPT'
        params.roomid = roomInfo.id
        const data = await chatUtil.setCommonParams(params)
        const options = {
            method:'POST',
            data,
            url:`${properties.botController}/api/v1/bot/chat/sendMessage`
        }
        const response = await chatUtil.axios(options)
        if(response.code !== 'OK'){
            console.error(`sendMessage Response =>${JSON.stringify(response)}`)
        }
        return response

    }

    /**
     * 개인정보 유무 체크(미사용)
     * @param {*} params 
     * @returns 
     */
    async conscentCheck(params){
        const options = {
            url:`${properties.botController}/api/v1/bot/chat/checkConscent`,
            method:'POST',
            data:params
        }

        return await chatUtil.axios(options)
    }

    

}
const botService = new BotService()