import { XMLParser } from 'fast-xml-parser'
import fetch from 'node-fetch'

export type ConvergeAuthorizeRequest = {
  accountId: string
  userId: string
  pin: string
  amount: number
  cardNumber: string
  expDate: string
  cvv?: string
}

export type ConvergeAuthorizeResponse = {
  result?: string
  resultMessage?: string
  transactionId?: string
  approvalCode?: string
}

export class ConvergeClient {
  constructor(private readonly endpoint: string) {}

  async authorize(request: ConvergeAuthorizeRequest): Promise<ConvergeAuthorizeResponse> {
    const xml = `
<txn>
  <ssl_transaction_type>ccauthonly</ssl_transaction_type>
  <ssl_account_id>${request.accountId}</ssl_account_id>
  <ssl_user_id>${request.userId}</ssl_user_id>
  <ssl_pin>${request.pin}</ssl_pin>
  <ssl_amount>${request.amount.toFixed(2)}</ssl_amount>
  <ssl_card_number>${request.cardNumber}</ssl_card_number>
  <ssl_exp_date>${request.expDate}</ssl_exp_date>
  ${request.cvv ? `<ssl_cvv2cvc2>${request.cvv}</ssl_cvv2cvc2>` : ''}
</txn>`.trim()

    const body = new URLSearchParams({
      xmldata: xml,
    })

    const response = await fetch(this.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body,
    })

    if (!response.ok) {
      throw new Error(`Converge request failed with HTTP status ${response.status}`)
    }

    const responseText = await response.text()

    const parser = new XMLParser()
    const parsed = parser.parse(responseText)

    const txn = parsed.txn ?? {}

    return {
      result: txn.ssl_result?.toString(),
      resultMessage: txn.ssl_result_message?.toString(),
      transactionId: txn.ssl_txn_id?.toString(),
      approvalCode: txn.ssl_approval_code?.toString(),
    }
  }
}
