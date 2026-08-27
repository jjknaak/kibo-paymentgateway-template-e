import { ConvergeClient } from '../../src/ConvergeClient'
import fetch from 'node-fetch'

jest.mock('node-fetch')

const mockedFetch = fetch as jest.MockedFunction<typeof fetch>

describe('ConvergeClient', () => {
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('should authorize a transaction and parse the Converge response', async () => {
    mockedFetch.mockResolvedValue({
      ok: true,
      status: 200,
      text: async () => `
        <?xml version="1.0" encoding="UTF-8"?>
        <txn>
          <ssl_result>0</ssl_result>
          <ssl_result_message>APPROVAL</ssl_result_message>
          <ssl_txn_id>TEST-TRANSACTION-ID</ssl_txn_id>
          <ssl_approval_code>ABC123</ssl_approval_code>
        </txn>
      `,
    } as any)

    const client = new ConvergeClient(
      'https://api.demo.convergepay.com/VirtualMerchantDemo/processxml.do'
    )

    const response = await client.authorize({
      accountId: 'test-account',
      userId: 'test-user',
      pin: 'test-pin',
      amount: 10,
      cardNumber: '4111111111111111',
      expDate: '1230',
      cvv: '123',
    })

    expect(mockedFetch).toHaveBeenCalledTimes(1)

    expect(mockedFetch).toHaveBeenCalledWith(
      'https://api.demo.convergepay.com/VirtualMerchantDemo/processxml.do',
      expect.objectContaining({
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      })
    )

    const fetchOptions = mockedFetch.mock.calls[0][1] as RequestInit
    const body = fetchOptions.body as URLSearchParams

    expect(body.get('xmldata')).toContain('<ssl_transaction_type>ccauthonly</ssl_transaction_type>')

    expect(response).toEqual({
      result: '0',
      resultMessage: 'APPROVAL',
      transactionId: 'TEST-TRANSACTION-ID',
      approvalCode: 'ABC123',
    })
  })
})
