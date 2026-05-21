# Ruby — Best Practices

## 📌 Reglas para IA / AI Rules
- **Duck typing es una fortaleza, no un riesgo** — `respond_to?` y el tipado implícito por comportamiento
- **Bloques, Procs y Lambdas son ciudadanos de primera clase** — aprovecha el estilo funcional de Ruby
- **Convention over configuration** — en Rails, sigue las convenciones antes de configurar
- **Frozen string literals** — `# frozen_string_literal: true` al inicio de cada archivo para performance

---

## 📖 Fundamentos del Lenguaje

```ruby
# frozen_string_literal: true

# Everything is an object
42.class         # => Integer
"hello".upcase   # => "HELLO"
nil.nil?         # => true
true.class       # => TrueClass

# Symbols vs Strings — symbols son inmutables e internados
:status           # Símbolo (más eficiente para keys de hash)
"status"          # String (mutable por defecto sin frozen_string_literal)

# Hash con symbol keys (más común en Ruby moderno)
user = { id: 1, name: "Alice", email: "alice@example.com" }
user[:name]       # => "Alice"
user.fetch(:role) { "user" }  # Valor por defecto con bloque

# Array methods funcionales
orders.select { |o| o.status == :pending }
orders.map { |o| o.total }
orders.reduce(0) { |sum, o| sum + o.total }
orders.group_by(&:status)     # Agrupa por el valor de status
orders.sort_by { |o| -o.total }  # Ordenar descendente
orders.any? { |o| o.total > 1000 }
orders.all? { |o| o.user_id == current_user.id }
orders.count { |o| o.status == :shipped }

# Pattern matching (Ruby 3.0+)
case user
in { role: "admin", active: true }
  grant_admin_access(user)
in { role: "user", email: /.*@example\.com/ }
  grant_employee_access(user)
in { active: false }
  raise ForbiddenError, "Inactive user"
end

# Multiple assignment / destructuring
first, *rest = [1, 2, 3, 4]    # first=1, rest=[2,3,4]
a, b = b, a                      # Swap sin variable temporal
name, age = ["Alice", 30]
```

---

## 📖 Clases y Módulos

```ruby
# frozen_string_literal: true

# Value Object — comparable, inmutable
class Money
  include Comparable
  
  attr_reader :amount, :currency
  
  def initialize(amount, currency)
    raise ArgumentError, "Amount cannot be negative" if amount.negative?
    raise ArgumentError, "Invalid currency: #{currency}" unless currency.match?(/\A[A-Z]{3}\z/)
    
    @amount   = amount.round(2)
    @currency = currency.freeze
    freeze  # Hacer el objeto inmutable
  end
  
  def +(other)
    raise ArgumentError, "Currency mismatch" unless currency == other.currency
    Money.new(amount + other.amount, currency)
  end
  
  def *(factor)
    Money.new(amount * factor, currency)
  end
  
  def <=>(other)
    return nil unless currency == other.currency
    amount <=> other.amount
  end
  
  def to_s = "#{format('%.2f', amount)} #{currency}"
  def inspect = "#<Money #{self}>"
  
  def ==(other)
    other.is_a?(Money) && amount == other.amount && currency == other.currency
  end
end

# Módulo como namespace
module Orders
  # Módulo como mixin
  module Auditable
    def self.included(base)
      base.before_save :set_timestamps
    end
    
    private
    
    def set_timestamps
      self.created_at ||= Time.current
      self.updated_at = Time.current
    end
  end
  
  # Clase de dominio
  class Order
    include Auditable
    
    attr_reader :id, :user_id, :status, :items
    
    VALID_STATUSES = %i[pending confirmed shipped cancelled].freeze
    
    def initialize(id:, user_id:)
      @id = id
      @user_id = user_id
      @status = :pending
      @items = []
    end
    
    def add_item(product_id:, quantity:, price:)
      raise InvalidStateError, "Cannot modify #{status} order" unless status == :pending
      raise ArgumentError, "Quantity must be positive" unless quantity.positive?
      
      @items << OrderItem.new(product_id: product_id, quantity: quantity, price: price)
    end
    
    def confirm!
      raise InvalidStateError, "Cannot confirm empty order" if items.empty?
      raise InvalidStateError, "Order already #{status}" unless status == :pending
      
      @status = :confirmed
    end
    
    def total
      items.sum { |item| item.price * item.quantity }
    end
    
    def pending? = status == :pending
    def confirmed? = status == :confirmed
  end
end
```

---

## 📖 Blocks, Procs y Lambdas

```ruby
# frozen_string_literal: true

# Block — closure inline
[1, 2, 3].each { |n| puts n }
[1, 2, 3].each do |n|
  puts n * 2
end

# yield — llamar al bloque dado a un método
def measure(label)
  start = Time.now
  result = yield  # Ejecutar el bloque
  elapsed = Time.now - start
  puts "#{label}: #{elapsed.round(3)}s"
  result
end

measure("DB query") { User.where(active: true).count }

# block_given? — verificar si se pasó un bloque
def paginate(records, &block)
  records.each_slice(20) do |batch|
    block.call(batch) if block_given?
  end
end

# Proc vs Lambda
# Lambda: valida número de args, return sale de la lambda
# Proc:   no valida args, return sale del método que la contiene

square = ->(n) { n ** 2 }      # Lambda (sintaxis stabby)
double = proc { |n| n * 2 }    # Proc

[1, 2, 3].map(&square)  # => [1, 4, 9]
[1, 2, 3].map(&method(:puts))  # Symbol#to_proc para métodos existentes

# Composición funcional (Ruby 2.6+)
sanitize    = ->(s) { s.strip.downcase }
validate    = ->(s) { raise "Empty" if s.empty? ; s }
normalize   = sanitize >> validate  # Composición: sanitize luego validate
```

---

## 📖 Rails — Patterns Modernos

```ruby
# frozen_string_literal: true

# Controller delgado — solo I/O
class Api::V1::OrdersController < ApplicationController
  before_action :authenticate_user!
  before_action :set_order, only: [:show, :update, :destroy]
  
  def create
    result = CreateOrder.call(
      user: current_user,
      params: order_params
    )
    
    if result.success?
      render json: OrderSerializer.new(result.order), status: :created
    else
      render json: { errors: result.errors }, status: :unprocessable_entity
    end
  end
  
  private
  
  def set_order
    @order = current_user.orders.find(params[:id])
  rescue ActiveRecord::RecordNotFound
    render json: { error: "Order not found" }, status: :not_found
  end
  
  def order_params
    params.require(:order).permit(
      items: [:product_id, :quantity]
    )
  end
end

# Service Object — lógica de negocio
class CreateOrder
  attr_reader :order, :errors
  
  def initialize(user:, params:)
    @user   = user
    @params = params
    @errors = []
    @order  = nil
  end
  
  def self.call(...)
    new(...).tap(&:call)
  end
  
  def call
    ActiveRecord::Base.transaction do
      build_order
      attach_items
      @order.save!
      OrderCreatedJob.perform_later(@order.id)
    end
  rescue ActiveRecord::RecordInvalid => e
    @errors = e.record.errors.full_messages
    raise ActiveRecord::Rollback
  end
  
  def success? = @errors.empty? && @order&.persisted?
  
  private
  
  def build_order
    @order = @user.orders.build(status: :pending)
  end
  
  def attach_items
    @params[:items].each do |item_params|
      product = Product.find(item_params[:product_id])
      @order.order_items.build(
        product: product,
        quantity: item_params[:quantity],
        unit_price: product.price
      )
    end
  end
end

# Model — solo validaciones, relaciones y scopes
class Order < ApplicationRecord
  belongs_to :user
  has_many :order_items, dependent: :destroy
  has_many :products, through: :order_items
  
  enum status: { pending: 0, confirmed: 1, shipped: 2, cancelled: 3 }
  
  validates :user, :status, presence: true
  validates :order_items, length: { minimum: 1, message: "must have at least one item" }
  
  scope :recent,      -> { order(created_at: :desc) }
  scope :for_user,    ->(user) { where(user: user) }
  scope :in_period,   ->(from, to) { where(created_at: from..to) }
  
  def total
    order_items.sum { |item| item.unit_price * item.quantity }
  end
end
```

---

## 📚 Referencias / References
- [Ruby Documentation](https://ruby-doc.org/)
- [Ruby Style Guide](https://rubystyle.guide/)
- [Rails Documentation](https://guides.rubyonrails.org/)
- [Practical Object-Oriented Design in Ruby — Sandi Metz](https://www.poodr.com/)
- [The Well-Grounded Rubyist](https://www.manning.com/books/the-well-grounded-rubyist-third-edition)
