import loginPage from "../loginScreen/login.page.js";


class download{
    title = `android=new UiSelector().text("WEBDRIVER")`;
    login = `android=new UiSelector().description("Login")`;
    

    async viewLaunchingPage(){
        const titleText = await $(this.title).isDisplayed();
        if(titleText){
            return true
        }else return false
    }

    async viewLoginPage(){
        await $(this.login).click();
        const isLoginPageViewed = await loginPage.isLoginPageDisplayed();
        if(isLoginPageViewed){
            return true
        }else return false
        
    }


}

export default new download();