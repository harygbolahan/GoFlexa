import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { toast } from "react-toastify"
import { useApp } from "@/context/AppContext"
import { BUYER_FEE_PERCENT, money } from "@/mock/helpers"

/** Cart / checkout. Orders are paid from the mock wallet balance. */
export function CheckoutPage() {
  const { cart, user, removeFromCart, updateQuantity, placeOrder } = useApp()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)

  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0)
  const fee = Math.round(subtotal * (BUYER_FEE_PERCENT / 100) * 100) / 100
  const total = Math.round((subtotal + fee) * 100) / 100
  const count = cart.reduce((s, i) => s + i.quantity, 0)

  const pay = () => {
    setBusy(true)
    window.setTimeout(() => {
      const res = placeOrder(cart.map((i) => ({ ...i, price: Math.round(i.price * (1 + BUYER_FEE_PERCENT / 100) * 100) / 100 })))
      setBusy(false)
      if (!res.ok) {
        toast.error(res.error ?? "Unable to place order")
        return
      }
      toast.success("Order placed successfully")
      navigate("/my-purchase")
    }, 800)
  }

  return (
    <div className="mx-auto my-10 w-11/12 max-w-4xl rounded-md bg-background p-6 shadow-xl">
      <div className="mb-10">
        <div className="flex items-center justify-between">
          <h4 className="text-xl font-bold">Shopping Cart</h4>
          <div className="text-muted-foreground">
            {count} {count === 1 ? "item" : "items"}
          </div>
        </div>
      </div>
      {cart.length === 0 ? (
        <div>
          <h2 className="mb-10 text-center">No accounts added to carts</h2>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="divide-y divide-border-light">
            {cart.map((item) => (
              <div key={item.id} className="flex items-center gap-4 py-4 first:pt-0">
                <img
                  alt=""
                  className="size-14 shrink-0 rounded-lg object-cover"
                  src={item.image ?? "/assets/demo-user.png"}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-foreground">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.seller ?? "Seller"}</p>
                </div>
                <div className="flex items-center gap-2 rounded-full border border-border-light px-2 py-1 text-sm">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    className="size-6 rounded-full text-lg leading-none hover:bg-muted disabled:opacity-40"
                    disabled={item.quantity <= 1}
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  >
                    −
                  </button>
                  <span className="w-5 text-center">{item.quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    className="size-6 rounded-full text-lg leading-none hover:bg-muted disabled:opacity-40"
                    disabled={item.available !== undefined && item.quantity >= item.available}
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  >
                    +
                  </button>
                </div>
                <span className="w-20 text-right font-medium text-foreground">{money(item.price * item.quantity)}</span>
                <button
                  type="button"
                  aria-label="Remove from cart"
                  className="text-xl leading-none text-muted-foreground hover:text-destructive"
                  onClick={() => removeFromCart(item.id)}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-2 border-t border-border-light pt-4 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span className="text-foreground">{money(subtotal)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Service charge ({BUYER_FEE_PERCENT}%)</span>
              <span className="text-foreground">{money(fee)}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-foreground">
              <span>Total</span>
              <span>{money(total)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Wallet balance</span>
              <span className={user.balance < total ? "text-destructive" : "text-foreground"}>{money(user.balance)}</span>
            </div>
          </div>
          {user.balance < total && (
            <p className="text-sm text-destructive">
              Insufficient balance.{" "}
              <Link to="/account/wallet" className="font-medium underline">
                Fund your wallet
              </Link>
            </p>
          )}
          <div className="flex justify-end gap-3">
            <Link to="/marketplace" className="appOutlineBtn">
              Continue shopping
            </Link>
            <button type="button" className="appBtn disabled:opacity-60" disabled={busy} onClick={pay}>
              {busy ? "Processing..." : `Pay ${money(total)}`}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
