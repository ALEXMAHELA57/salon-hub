def send_sms(phone, text):
    """Replace with a real SMS provider (e.g. Africa's Talking, Beem). Prints to the console for now."""
    print(f'[SMS to {phone}] {text}')


def initiate_payment(payment):
    """Replace with a Selcom / AzamPay / Flutterwave call using your merchant credentials.
    Return whatever the frontend needs (checkout URL, USSD push status...)."""
    return {'status': 'pending', 'message': 'Payment provider not configured yet', 'reference': str(payment.reference)}