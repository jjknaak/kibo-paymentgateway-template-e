import type {
  AdapterContext,
  PaymentGatwayAdapter,
  CaptureRequest,
  CreditRequest,
  GatewayAuthorizationRequest,
  GatewayAuthorizeResponse,
  GatewayCaptureResponse,
  GatewayCreditResponse,
  GatewayDebitResponse,
  GatewayGetGiftCardBalanceRequest,
  GatewayGetGiftCardBalanceResponse,
  GatewayGiftCardCreateRequest,
  GatewayGiftCardCreateResponse,
  GatewayVoidResponse,
  Logger,
  AuthorizeIdKeyNameResponse,
  GatewayInteraction,
  ValidateResponse,
} from '@kibocommerce/kibo-paymentgateway-hosting'
import { SessionRequest } from '@kibocommerce/kibo-paymentgateway-hosting/dist/types/models/SessionRequest'
import { SessionResponse } from '@kibocommerce/kibo-paymentgateway-hosting/dist/types/models/SessionResponse'
import type { CustomAdapterSettings } from './types'
import { ConvergeClient } from './ConvergeClient'
import config from './Config'
export class CustomGatewayAdapter implements PaymentGatwayAdapter {
  context: AdapterContext
  logger: Logger
  settings?: CustomAdapterSettings
  constructor(context: AdapterContext, logger: Logger, settings?: CustomAdapterSettings) {
    this.context = context
    this.logger = logger
    this.settings = settings
  }
  async authorize(request: GatewayAuthorizationRequest): Promise<GatewayAuthorizeResponse> {
    //  this.logger.info(`Authorization request received for amount: ${request.amount}`)

    if (!request.amount) {
      throw new Error('Authorization amount is required.')
    }

    if (!request.card?.numberPart) {
      throw new Error('Card number is required.')
    }

    if (!request.card.expireMonth || !request.card.expireYear) {
      throw new Error('Card expiration date is required.')
    }

    const accountId = config.get('settings.accountId')
    const userId = config.get('settings.userId')
    const pin = config.get('settings.pin')
    const endpoint = config.get('settings.endpoint')

    const expMonth = request.card.expireMonth.toString().padStart(2, '0')
    const expYear = request.card.expireYear.toString().slice(-2)
    const expDate = `${expMonth}${expYear}`

    const client = new ConvergeClient(endpoint)

    const convergeResponse = await client.authorize({
      accountId,
      userId,
      pin,
      amount: request.amount,
      cardNumber: request.card.numberPart,
      expDate,
      cvv: request.card.cvv ?? undefined,
    })

    return {
      authCode: convergeResponse.approvalCode ?? null,
      transactionId: convergeResponse.transactionId ?? null,
      responseText: convergeResponse.resultMessage ?? null,
      responseCode: convergeResponse.result ?? null,
      isDeclined: convergeResponse.result !== '0',
    }
    throw new Error('Method not implemented.')
  }
  async authorizeWithToken(
    request: GatewayAuthorizationRequest
  ): Promise<GatewayAuthorizeResponse> {
    this.logger.info(`Authorization request received for amount: ${request.amount}`)

    return {
      authCode: 'TEST-AUTH',
      transactionId: 'TEST-TRANSACTION',
      responseText: 'TEST APPROVAL',
      responseCode: '0',
      isDeclined: false,
    }
    //throw new Error('Method not implemented.')
  }
  async capture(request: CaptureRequest): Promise<GatewayCaptureResponse> {
    throw new Error('Method not implemented.')
  }
  async credit(request: CreditRequest): Promise<GatewayCreditResponse> {
    throw new Error('Method not implemented.')
  }
  async void(request: CaptureRequest): Promise<GatewayVoidResponse> {
    throw new Error('Method not implemented.')
  }
  async authorizeAndCapture(request: GatewayAuthorizationRequest): Promise<GatewayDebitResponse> {
    throw new Error('Method not implemented.')
  }
  async authorizeAndCaptureWithToken(
    request: GatewayAuthorizationRequest
  ): Promise<GatewayDebitResponse> {
    throw new Error('Method not implemented.')
  }
  async createGiftCard(
    request: GatewayGiftCardCreateRequest
  ): Promise<GatewayGiftCardCreateResponse> {
    throw new Error('Method not implemented.')
  }
  async getBalance(
    request: GatewayGetGiftCardBalanceRequest
  ): Promise<GatewayGetGiftCardBalanceResponse> {
    throw new Error('Method not implemented.')
  }
  async validateAuthTransaction(request: GatewayInteraction): Promise<ValidateResponse> {
    throw new Error('Method not implemented.')
  }
  async getAuthorizationIDKeyName(): Promise<AuthorizeIdKeyNameResponse> {
    throw new Error('Method not implemented.')
  }
  async session(request: SessionRequest): Promise<SessionResponse> {
    throw new Error('Method not implemented.')
  }
}
