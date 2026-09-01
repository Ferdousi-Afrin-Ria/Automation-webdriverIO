import { expect } from '@wdio/globals'
import download from '../pageobjects/launchingScreen/download'
//import LoginPage from '../pageobjects/login.page.js'
////import SecurePage from '../pageobjects/secure.page.js'

describe('Installing application', () => {
    it('View the launching page', async () => {
        expect(await download.viewLaunchingPage()).toBe(true);
        //await LoginPage.login('tomsmith', 'SuperSecretPassword!')
        
    })
})

