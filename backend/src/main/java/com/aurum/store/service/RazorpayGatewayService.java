package com.aurum.store.service;

import com.aurum.store.exception.BadRequestException;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Wraps Razorpay Java SDK calls so order creation and signature verification stay isolated.
 */
@Service
public class RazorpayGatewayService {

	private final String keyId;
	private final String keySecret;

	public RazorpayGatewayService(
		@Value("${razorpay.key.id:}") String keyId,
		@Value("${razorpay.key.secret:}") String keySecret
	) {
		this.keyId = keyId == null ? "" : keyId.trim();
		this.keySecret = keySecret == null ? "" : keySecret.trim();
	}

	public String getKeyId() {
		ensureConfigured();
		return keyId;
	}

	public String createOrder(long amountPaise, String receipt) {
		ensureConfigured();
		try {
			RazorpayClient client = new RazorpayClient(keyId, keySecret);
			JSONObject request = new JSONObject();
			request.put("amount", amountPaise);
			request.put("currency", "INR");
			request.put("receipt", receipt);
			Order rpOrder = client.orders.create(request);
			return rpOrder.get("id");
		} catch (RazorpayException ex) {
			throw new BadRequestException("Could not create Razorpay order: " + ex.getMessage());
		}
	}

	public boolean verifySignature(String razorpayOrderId, String razorpayPaymentId, String razorpaySignature) {
		ensureConfigured();
		try {
			JSONObject attributes = new JSONObject();
			attributes.put("razorpay_order_id", razorpayOrderId);
			attributes.put("razorpay_payment_id", razorpayPaymentId);
			attributes.put("razorpay_signature", razorpaySignature);
			return Utils.verifyPaymentSignature(attributes, keySecret);
		} catch (RazorpayException ex) {
			return false;
		}
	}

	private void ensureConfigured() {
		String lowerId = keyId.toLowerCase();
		String lowerSecret = keySecret.toLowerCase();
		if (keyId.isBlank()
			|| keySecret.isBlank()
			|| lowerId.contains("your_key_id")
			|| lowerSecret.contains("your_razorpay_test_secret")
			|| lowerSecret.contains("your_key_secret")) {
			throw new BadRequestException(
				"Razorpay test keys are not configured. Set real RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET from your Razorpay Test Mode dashboard."
			);
		}
	}
}
