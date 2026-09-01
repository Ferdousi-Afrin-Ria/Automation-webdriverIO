import { expect } from '@wdio/globals'
import download from '../../pageobjects/launchingScreen/download'
import loginPage from '../../pageobjects/loginScreen/login.page'
import commonUtils from "../../utils/commonUtils.js";
const signUpData = commonUtils.loadJson("../testData/signUpData/signUpData.json")


describe('Login page functionality', () => {
    console.log("data:",  signUpData.emailForSignUp, signUpData.passwordForSignUp)

    it('View the login page', async () => {
        expect(await download.viewLoginPage()).toBe(true);
        //await LoginPage.login('tomsmith', 'SuperSecretPassword!')
        
    })
    
    it ('View Sign Up Page', async() =>{
        expect(await loginPage.viewSignUp()).toBe(true);
    });
    it('Verify user can sign Up or not', async() =>{
        expect(await loginPage.signUp(signUpData.emailForSignUp, signUpData.passwordForSignUp,signUpData.confirmPassword)).toBe(true);
    });
    it('Verify user can login or not', async() =>{
        expect(await loginPage.login(signUpData.emailForSignUp, signUpData.passwordForSignUp)).toBe(true);
    });

})

