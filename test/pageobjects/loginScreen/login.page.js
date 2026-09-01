import { $ } from '@wdio/globals'
import download from '../launchingScreen/download';


class loginPage{
   loginBtn = `android=new UiSelector().description("button-LOGIN")`;
   loginTab =`android=new UiSelector().description("button-login-container")`
   signUpTab = `android=new UiSelector().description("button-sign-up-container")`;
   signUpBtn = `android=new UiSelector().description("button-SIGN UP")`
   emailFieldForSignUp =  `//android.widget.EditText[@content-desc="input-email"]`
   passwordForSignUp = `//android.widget.EditText[@content-desc="input-password"]`
   confirmPasswordForSignUp  = `//android.widget.EditText[@content-desc="input-repeat-password"]`
   confirmationTitleForSignUp = `android=new UiSelector().resourceId("com.wdiodemoapp:id/alert_title")`
   okBtn = `android=new UiSelector().resourceId("android:id/button1")`
   messageForLogin = `android=new UiSelector().resourceId("android:id/message")`


    // get inputUsername () {
    //     return $('#username');
    // }

    // get inputPassword () {
    //     return $('#password');
    // }

    // get btnSubmit () {
    //     return $('button[type="submit"]');
    // }
    async isLoginPageDisplayed(){
        const loginBtn = await $(this.loginBtn);

     await loginBtn.waitForDisplayed({
        timeout: 10000
        });

        return await loginBtn.isDisplayed();

    }

    async viewSignUp(){
        await $(this.signUpTab).click();
       const isVisible = await $(this.signUpBtn).isDisplayed();
       if(isVisible){
        return true
       }else return false
    }

    async signUp(email,pass,retryPass){
        await driver.pause(3000)
        await $(this.emailFieldForSignUp).setValue(email);
        console.log(
    await $(this.emailFieldForSignUp).getText()
);
        await $(this.passwordForSignUp).setValue(pass);
        await $(this.confirmPasswordForSignUp).setValue(retryPass);
        await $(this.signUpBtn).click();
        await  driver.pause(3000);
        const title = await $(this.confirmationTitleForSignUp).getText();
        if(title === 'Signed Up!'){
            await $(this.okBtn).click();
            return true
        }else return false

    }

    async login(email,password){
        await $(this.loginTab).click();
        const emailtext = await $(this.emailFieldForSignUp).getText();
        await $(this.passwordForSignUp).isDisplayed();
        await $(this.loginBtn).click();
        await driver.pause(3000);
        const message =  await $(this.messageForLogin).getText();
        if (message === 'You are logged in!'){
            await $(this.okBtn).click();
            return true

        }else return false



    }
    
    // async login(username, password) {
    //     await this.inputUsername.setValue(username);
    //     await this.inputPassword.setValue(password);
    //     await this.btnSubmit.click();
    // }

    /**
     * overwrite specific options to adapt it to page object
     */
   
}

export default new loginPage();
