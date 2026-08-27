import { CustomGatewayAdapter } from '../../src/CustomGatewayAdapter'
import { mockAdapterContext } from '../../__mocks__/AdapterContext'
import { mockLoggerFactory } from '../../__mocks__/LoggerFactory'
import { GatewayAuthorizeResponse } from '@kibocommerce/kibo-paymentgateway-hosting'
import { ConvergeClient } from '../../src/ConvergeClient'
import config from '../../src/Config'
const createAdapter = (context = {}, logger = mockLoggerFactory()) =>
  new CustomGatewayAdapter(context, logger, config.get('settings'))

describe('Kibo Payment Gateway - Custom Gateway Adapter', () => {
  it('should create custom gateway adapter', () => {
    const adapter = createAdapter(mockAdapterContext)
    expect(adapter.context).toEqual(mockAdapterContext)
  })

  it('should call custom gateway adapter method - authorize', async () => {
    const accountId = config.get('settings.accountId')
    const userId = config.get('settings.userId')
    const pin = config.get('settings.pin')
    const endpoint = config.get('settings.endpoint')

    const mockConvergeAuthorize = jest
      .spyOn(ConvergeClient.prototype, 'authorize')
      .mockResolvedValue({
        result: '0',
        resultMessage: 'APPROVAL',
        transactionId: 'TEST-TRANSACTION-ID',
        approvalCode: 'ABC123',
      })

    const mockRequest = {
      amount: 100,
      card: {
        numberPart: '4111111111111111',
        cvv: '123',
        expireMonth: 12,
        expireYear: 2030,
        cardHolderName: 'Test Customer',
      },
    }

    const adapter = createAdapter(mockAdapterContext)

    const response = await adapter.authorize(mockRequest)

    expect(mockConvergeAuthorize).toHaveBeenCalledTimes(1)

    expect(mockConvergeAuthorize).toHaveBeenCalledWith(
      expect.objectContaining({
        amount: 100,
        cardNumber: '4111111111111111',
        expDate: '1230',
        cvv: '123',
      })
    )

    expect(response).toEqual({
      authCode: 'ABC123',
      transactionId: 'TEST-TRANSACTION-ID',
      responseText: 'APPROVAL',
      responseCode: '0',
      isDeclined: false,
    })
  })

  it('should call custom gateway adapter method - authorizeWithToken', async () => {
    const mockRequest = {
      amount: 100,
      token: {
        id: 'test-token',
        type: 'Converge',
        token: 'ABC123',
      },
    }

    const adapter = createAdapter(mockAdapterContext)

    const response = await adapter.authorizeWithToken(mockRequest)

    expect(response).toEqual({
      authCode: 'TEST-AUTH',
      transactionId: 'TEST-TRANSACTION',
      responseText: 'TEST APPROVAL',
      responseCode: '0',
      isDeclined: false,
    })
    // const mockRequest = {}
    // const mockResponse = {}

    // const adapter = createAdapter(mockAdapterContext)
    // await expect(adapter.authorizeWithToken(mockRequest)).rejects.toThrow()
  })

  it('should call custom gateway adapter method - capture', async () => {
    const mockRequest = {}
    const mockResponse = {}

    const adapter = createAdapter(mockAdapterContext)
    await expect(adapter.capture(mockRequest)).rejects.toThrow()
  })

  it('should call custom gateway adapter method - credit', async () => {
    const mockRequest = {}
    const mockResponse = {}

    const adapter = createAdapter(mockAdapterContext)
    await expect(adapter.credit(mockRequest)).rejects.toThrow()
  })

  it('should call custom gateway adapter method - void', async () => {
    const mockRequest = {}
    const mockResponse = {}

    const adapter = createAdapter(mockAdapterContext)
    await expect(adapter.void(mockRequest)).rejects.toThrow()
  })

  it('should call custom gateway adapter method - authorizeAndCapture', async () => {
    const mockRequest = {}
    const mockResponse = {}

    const adapter = createAdapter(mockAdapterContext)
    await expect(adapter.authorizeAndCapture(mockRequest)).rejects.toThrow()
  })

  it('should call custom gateway adapter method - authorizeAndCaptureWithToken', async () => {
    const mockRequest = {}
    const mockResponse = {}

    const adapter = createAdapter(mockAdapterContext)
    await expect(adapter.authorizeAndCaptureWithToken(mockRequest)).rejects.toThrow()
  })

  it('should call custom gateway adapter method - createGiftCard', async () => {
    const mockRequest = {}
    const mockResponse = {}

    const adapter = createAdapter(mockAdapterContext)
    await expect(adapter.createGiftCard(mockRequest)).rejects.toThrow()
  })

  it('should call custom gateway adapter method - getBalance', async () => {
    const mockRequest = {}
    const mockResponse = {}

    const adapter = createAdapter(mockAdapterContext)
    await expect(adapter.getBalance(mockRequest)).rejects.toThrow()
  })

  it('should call custom gateway adapter method - validateAuthTransaction', async () => {
    const mockRequest = {}
    const mockResponse = {}

    const adapter = createAdapter(mockAdapterContext)
    await expect(adapter.validateAuthTransaction(mockRequest)).rejects.toThrow()
  })

  it('should call custom gateway adapter method - getAuthorizationIDKeyName', async () => {
    const mockRequest = {}
    const mockResponse = {}

    const adapter = createAdapter(mockAdapterContext)
    await expect(adapter.getAuthorizationIDKeyName()).rejects.toThrow()
  })
})
