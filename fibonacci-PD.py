import time

# Complejidad: O(2^n)
def fibonacci_recursivo(n):
    if n <= 1:
        return n
    return fibonacci_recursivo(n - 1) + fibonacci_recursivo(n - 2)

# Complejidad: O(n)
def fibonacci_top_down(n, memo=None):
    if memo is None:
        memo = {}
    
    if n in memo:
        return memo[n]
    
    if n <= 1:
        return n
    
    memo[n] = fibonacci_top_down(n - 1, memo) + fibonacci_top_down(n - 2, memo)
    return memo[n]

def medir_tiempo():
    n = 40  # El número solicitado
    print(f"--- Comparación de Rendimiento para Fibonacci({n}) ---\n")

    # --- Medición Sin PD ---
    inicio = time.perf_counter()  # Inicia el cronómetro de alta precisión
    res_normal = fibonacci_recursivo(n)
    fin = time.perf_counter()     # Detiene el cronómetro
    tiempo_normal = fin - inicio
    
    print(f"Recursivo (Sin PD):")
    print(f"  Resultado: {res_normal}")
    print(f"  Tiempo:    {tiempo_normal:.8f} segundos")
    print("-" * 30)

    # --- Medición Con PD (Top-Down) ---
    inicio = time.perf_counter()
    res_dp = fibonacci_top_down(n)
    fin = time.perf_counter()
    tiempo_dp = fin - inicio

    print(f"Top-Down (Con PD):")
    print(f"  Resultado: {res_dp}")
    print(f"  Tiempo:    {tiempo_dp:.8f} segundos")
    print("-" * 30)

    # Nota sobre la escala
    print("\nNOTA: Para n=6, la diferencia es microscópica.")
    print("Prueba cambiando n a 35 o 40 para ver una diferencia dramática.")

if __name__ == "__main__":
    medir_tiempo()