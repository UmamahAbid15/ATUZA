
import { useEffect } from "react";
import { Link } from "react-router-dom";

function PaymentSuccess() {
    useEffect(() => {
        document.title = "Payment Verification | ATUZA";
    }, []);

    return (
        <div className="payment-result-page">
            <div className="payment-result-card">
                <h2>Payment Verification</h2>

                <p>
                    Thank you for shopping with ATUZA.
                </p>

                <p>
                    We are waiting for confirmation of your
                    payment from Safepay.
                </p>

                <p>
                    Your order will be confirmed once the
                    payment has been verified by our server.
                </p>

                <Link to="/my-orders">
                    View My Orders
                </Link>
            </div>
        </div>
    );
}

export default PaymentSuccess;
